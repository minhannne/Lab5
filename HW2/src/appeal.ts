import { z } from 'zod'
import { evidence } from './evidence'

export const appealInputSchema = z.strictObject({
  matchId: z.literal(evidence.matchId),
  reason: z.string().trim().min(10).max(500),
})

export type AppealDraft = z.infer<typeof appealInputSchema>

const unsafeReasonCharacters = /[\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u

const validatedAppealInput = appealInputSchema.refine(
  ({ reason }) => !unsafeReasonCharacters.test(reason),
  {
    path: ['reason'],
    message: 'Lý do chứa ký tự điều khiển hoặc ký tự đổi hướng hiển thị.',
  },
)

export function prepareAppealDraft(input: unknown): AppealDraft {
  return validatedAppealInput.parse(input)
}
export async function draftCommunityAppeal(
  input: unknown,
  requestApproval: (draft: AppealDraft) => Promise<boolean>,
  saveDraft: (draft: AppealDraft) => void,
): Promise<'saved' | 'cancelled'> {
  const draft = prepareAppealDraft(input)
  const approved = await requestApproval(draft)

  if (approved !== true) {
    return 'cancelled'
  }

  saveDraft(draft)
  return 'saved'
} 