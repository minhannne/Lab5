export const sendSupportMessage = {
  name: 'sendSupportMessage',
  description: 'Gửi tin nhắn vào phòng hỗ trợ sau khi người dùng xác nhận.',
  inputSchema: {
    type: 'object',
    properties: {
      roomId: { type: 'string', pattern: '^[a-zA-Z0-9-]{1,40}$' },
      message: { type: 'string', minLength: 1, maxLength: 500 },
    },
    required: ['roomId', 'message'],
  },
  annotations: { readOnlyHint: false, consequentialHint: true },

  async execute({ roomId, message }, { signal } = {}) {
    const text = typeof message === 'string' ? message.trim() : ''
    if (
      typeof roomId !== 'string' ||
      !/^[a-zA-Z0-9-]{1,40}$/.test(roomId) ||
      !text ||
      text.length > 500
    ) {
      throw new Error('Mã phòng hoặc nội dung tin nhắn không hợp lệ.')
    }

    signal?.throwIfAborted()

    const confirmed = window.confirm(
      `Gửi tin nhắn vào phòng ${roomId}?\n\n${text}`
    )

    if (!confirmed) return { sent: false, reason: 'user_cancelled' }

    signal?.throwIfAborted()

    const response = await fetch('/api/support/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId, message: text }),
      signal,
    })

    if (!response.ok) throw new Error(`Gửi tin thất bại (HTTP ${response.status}).`)
    return response.json()
  },
}