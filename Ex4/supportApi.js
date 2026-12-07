export default function supportApi() {
  const messages = []

  return {
    name: 'support-api',
    configureServer(server) {
      server.middlewares.use('/api/support/messages', async (req, res) => {
        function reply(status, data) {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(data))
        }

        if (req.method !== 'POST') {
          res.setHeader('Allow', 'POST')
          return reply(405, { error: 'Chỉ hỗ trợ POST.' })
        }

        if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
          return reply(415, { error: 'Yêu cầu Content-Type: application/json.' })
        }

        let body
        try {
          const chunks = []
          let size = 0
          for await (const chunk of req) {
            size += chunk.length
            if (size <= 8192) chunks.push(chunk)
          }
          if (size > 8192) return reply(413, { error: 'Yêu cầu quá lớn.' })
          body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        } catch {
          return reply(400, { error: 'JSON không hợp lệ.' })
        }

        const { roomId, message } = body ?? {}
        const text = typeof message === 'string' ? message.trim() : ''
        if (
          typeof roomId !== 'string' ||
          !/^[a-zA-Z0-9-]{1,40}$/.test(roomId) ||
          !text ||
          text.length > 500
        ) {
          return reply(400, { error: 'Mã phòng hoặc tin nhắn không hợp lệ.' })
        }

        const now = Date.now()
        const recent = messages.filter(({ createdAt }) => now - createdAt < 60_000)
        if (recent.length >= 5) {
          return reply(429, { error: 'Đã đạt giới hạn 5 tin mỗi phút.' })
        }

        const id = messages.length + 1
        messages.push({ id, roomId, message: text, createdAt: now })
        return reply(201, { sent: true, id, roomId })
      })
    },
  }
}