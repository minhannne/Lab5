import { useEffect } from 'react'
import { queryClips } from '../data/evidenceClips.js'
import { sendSupportMessage } from '../tools/sendSupportMessage.js'

const searchEvidenceClips = {
  name: 'searchEvidenceClips',
  description: 'Tìm clip FPS và handcam theo tên người chơi.',
  inputSchema: {
    type: 'object',
    properties: {
      player: { type: 'string' },
    },
    required: ['player'],
  },
  execute: async ({ player }) => queryClips(player),
  annotations: { readOnlyHint: true },
}

export default function useEvidenceMcp() {
  useEffect(() => {
    const modelContext = document.modelContext ?? navigator.modelContext
    if (typeof modelContext?.registerTool !== 'function') return

    const cleanup = [searchEvidenceClips, sendSupportMessage].map((tool) => {
      const controller = new AbortController()

      async function register() {
        try {
          await modelContext.registerTool(tool, { signal: controller.signal })
        } catch (error) {
          if (!controller.signal.aborted) {
            console.error(`Không đăng ký được ${tool.name}:`, error)
          }
        }
      }

      register()

      return () => {
        controller.abort()
        modelContext.unregisterTool?.(tool.name)
      }
    })

    return () => {
      for (const unregister of cleanup) unregister()
    }
  }, [])
}