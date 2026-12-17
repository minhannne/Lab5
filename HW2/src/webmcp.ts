import { z } from 'zod'
import { appealInputSchema, draftCommunityAppeal } from './appeal'
import { compareBanTimeline, queryEvidenceTelemetry } from './evidence'

type ToolClient = {
  signal?: AbortSignal
  requestUserInteraction?: (callback: () => boolean) => Promise<unknown>
}

type WebMcpTool = {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  annotations: { readOnlyHint: boolean }
  execute: (input: unknown, client?: ToolClient) => Promise<unknown>
}

type ModelContext = {
  registerTool: (
    tool: WebMcpTool,
    options?: { signal: AbortSignal },
  ) => void | Promise<void>
  unregisterTool?: (name: string) => void
}

const matchSchema = z.strictObject({
  matchId: z.string().min(1).describe('Mã trận cần tra cứu, ví dụ match-001.'),
})

const matchInputSchema = z.toJSONSchema(matchSchema)

const readTools: WebMcpTool[] = [
  {
    name: 'queryEvidenceTelemetry',
    description: 'Đọc FPS, độ giật dọc trong game và desync của một trận.',
    inputSchema: matchInputSchema,
    annotations: { readOnlyHint: true },
    execute: async (input) => queryEvidenceTelemetry(matchSchema.parse(input)),
  },
  {
    name: 'compareBanTimeline',
    description: 'So sánh mốc ban trên server với mốc sự kiện trên handcam.',
    inputSchema: matchInputSchema,
    annotations: { readOnlyHint: true },
    execute: async (input) => compareBanTimeline(matchSchema.parse(input)),
  },
]

export function registerEvidenceTools() {
  const current = (document as Document & { modelContext?: ModelContext })
    .modelContext
  const legacy = 'modelContext' in navigator
    ? (navigator.modelContext as ModelContext | undefined)
    : undefined
  const availableContext = current ?? legacy

  if (!availableContext || typeof availableContext.registerTool !== 'function') {
    return
  }

  const context: ModelContext = availableContext
  const controller = new AbortController()
  const registeredNames: string[] = []

  const appealTool: WebMcpTool = {
    name: 'draftCommunityAppeal',
    description: 'Lưu bản nháp khiếu nại sau khi người dùng xác nhận.',
    inputSchema: z.toJSONSchema(appealInputSchema),
    annotations: { readOnlyHint: false },
    execute: async (input, client) => {
      const isCancelled = () =>
        controller.signal.aborted || client?.signal?.aborted === true

      try {
        const status = await draftCommunityAppeal(
          input,
          async (draft) => {
            const confirmDraft = () =>
              !isCancelled() &&
              window.confirm(
                `Lưu bản nháp cho trận ${draft.matchId}?\n\nLý do:\n${draft.reason}`,
              )

            if (client?.requestUserInteraction) {
              return (await client.requestUserInteraction(confirmDraft)) === true
            }

            return Boolean(current) && confirmDraft()
          },
          (draft) => {
            if (isCancelled()) throw new Error('Yêu cầu đã bị hủy.')
            localStorage.setItem('hw2.appealDraft', JSON.stringify(draft))
          },
        )

        return { status }
      } catch (error) {
        if (isCancelled()) return { status: 'cancelled' }

        return {
          status: 'error',
          message: error instanceof z.ZodError
            ? 'Mã trận hoặc lý do khiếu nại không hợp lệ.'
            : 'Không thể lưu bản nháp.',
        }
      }
    },
  }

  function cleanup() {
    controller.abort()
    for (const name of registeredNames.splice(0)) {
      context.unregisterTool?.(name)
    }
  }

  async function register() {
    for (const tool of [...readTools, appealTool]) {
      if (controller.signal.aborted) return

      if (current) {
        await context.registerTool(tool, { signal: controller.signal })
      } else {
        await context.registerTool(tool)
        if (controller.signal.aborted) {
          context.unregisterTool?.(tool.name)
          return
        }
        registeredNames.push(tool.name)
      }
    }
  }

  void register().catch((error: unknown) => {
    if (controller.signal.aborted) return
    cleanup()
    console.error('WebMCP registration failed:', error)
  })

  return cleanup
}