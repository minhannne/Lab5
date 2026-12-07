import { useEffect, useState } from 'react'
import { useRealtimeRoom } from './hooks/useRealtimeRoom'

async function requestMessages(user, roomId, options = {}) {
  const token = await user.getIdToken()
  const response = await fetch(`/api/rooms/${encodeURIComponent(roomId)}/messages`, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  })

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.error || `API trả về lỗi ${response.status}`)
  }

  return data
}

export default function ChatRoom({ roomId, user }) {
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const [draft, setDraft] = useState('')
const [sending, setSending] = useState(false)

  useRealtimeRoom(roomId, (message) => {
    setMessages((current) =>
      current.some((item) => item._id === message._id)
        ? current
        : [...current, message]
    )
  })

  useEffect(() => {
    const controller = new AbortController()

    requestMessages(user, roomId, { signal: controller.signal })
      .then((history) => {
        if (controller.signal.aborted) return

        setMessages((current) => {
          const byId = new Map(history.map((message) => [message._id, message]))
          for (const message of current) {
            byId.set(message._id, message)
          }
          return [...byId.values()]
        })
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message)
      })

    return () => controller.abort()
  }, [roomId, user])
async function handleSend(event) {
  event.preventDefault()
  const text = draft.trim()
  if (!text || sending) return

  setSending(true)
  setError('')

  try {
    await requestMessages(user, roomId, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    setDraft('')
  } catch (err) {
    setError(err.message)
  } finally {
    setSending(false)
  }
}
  return (
    <section>
      <h2>Phòng {roomId}</h2>
      {error && <p role="alert">{error}</p>}
      {messages.length === 0 && <p>Chưa có tin nhắn.</p>}
      <ul>
        {messages.map((message) => (
          <li key={message._id}>
            <strong>{message.senderName}</strong> {message.text}
          </li>
        ))}
      </ul>
      <form onSubmit={handleSend}>
  <label htmlFor="chat-message">Tin nhắn</label>
  <input
    id="chat-message"
    value={draft}
    onChange={(event) => setDraft(event.target.value)}
    maxLength={1000}
    disabled={sending}
    required
  />
  <button type="submit" disabled={sending}>
    {sending ? 'Đang gửi…' : 'Gửi'}
  </button>
</form>
    </section>
  )
}