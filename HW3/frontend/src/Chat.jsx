import { useEffect, useRef, useState } from 'react'
import { usePusher } from './usePusher'

async function chatRequest(user, path, options = {}) {
  const token = await user.getIdToken()
  const response = await fetch(path, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new Error(`API trả về HTTP ${response.status}`)
  }

  return response.json()
}

function mergeMessages(current, incoming) {
  const byId = new Map()

  for (const message of [...(current ?? []), ...incoming]) {
    byId.set(message._id, message)
  }

  return [...byId.values()].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id),
  )
}

function RoomMessages({ user, room, pusher }) {
  const [messages, setMessages] = useState(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const path = `/api/rooms/${room.id}/messages`

  useEffect(() => {
    if (!pusher) return

    const controller = new AbortController()
    const channelName = `private-room-${room.id}`
    const channel = pusher.subscribe(channelName)

    async function loadHistory() {
      try {
        const data = await chatRequest(user, path, { signal: controller.signal })
        setMessages((current) => mergeMessages(current, data.messages))
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message)
      }
    }

    function receiveMessage({ message }) {
      setMessages((current) => mergeMessages(current, [message]))
    }

    function showSubscriptionError() {
      setError('Không đăng ký được kênh realtime của phòng.')
    }

    channel.bind('message-created', receiveMessage)
    channel.bind('pusher:subscription_succeeded', loadHistory)
    channel.bind('pusher:subscription_error', showSubscriptionError)
    loadHistory()

    return () => {
      controller.abort()
      channel.unbind('message-created', receiveMessage)
      channel.unbind('pusher:subscription_succeeded', loadHistory)
      channel.unbind('pusher:subscription_error', showSubscriptionError)
      pusher.unsubscribe(channelName)
    }
  }, [user, path, room.id, pusher])

  async function sendMessage(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!messages || !text || sending) return

    setSending(true)
    setError('')

    try {
      const { message } = await chatRequest(user, path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      setMessages((current) => mergeMessages(current, [message]))
      setDraft('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="chat-panel">
      <h2>{room.name}</h2>
      {error && <p role="alert">{error}</p>}
      {!messages && !error && <p>Đang tải tin nhắn…</p>}
      {messages?.length === 0 && <p>Phòng này chưa có tin nhắn.</p>}

      <ul className="message-list">
        {messages?.map((message) => (
          <li key={message._id}>
            <strong>{message.author.name}</strong> — {message.text}
          </li>
        ))}
      </ul>

      <form onSubmit={sendMessage}>
        <label htmlFor="message-text">Tin nhắn</label>
        <input
          id="message-text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={1000}
          disabled={sending}
        />
        <button type="submit" disabled={!messages || !draft.trim() || sending}>
          Gửi
        </button>
      </form>
    </section>
  )
}

export default function Chat({ user }) {
  const pusher = usePusher(user)
  const drawerToggle = useRef(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [rooms, setRooms] = useState(null)
  const [selectedId, setSelectedId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    chatRequest(user, '/api/rooms', { signal: controller.signal })
      .then((data) => setRooms(data.rooms))
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message)
      })

    return () => controller.abort()
  }, [user])

  if (error) return <p role="alert">{error}</p>
  if (!rooms) return <p>Đang tải phòng…</p>

  const activeRoom = rooms.find((room) => room.id === selectedId) || rooms[0]

  return (
    <div className="chat-shell">
      <div className="chat-layout">
        <button
          ref={drawerToggle}
          className="room-toggle"
          type="button"
          aria-controls="room-drawer"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((open) => !open)}
        >
          Danh sách phòng
        </button>

        <nav
          id="room-drawer"
          className="room-drawer"
          aria-label="Phòng chat"
          data-open={drawerOpen}
        >
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              aria-pressed={room.id === activeRoom.id}
              onClick={() => {
                setSelectedId(room.id)
                setDrawerOpen(false)
                drawerToggle.current?.focus()
              }}
            >
              {room.name}
            </button>
          ))}
        </nav>

        <RoomMessages
          key={activeRoom.id}
          user={user}
          room={activeRoom}
          pusher={pusher}
        />
      </div>
    </div>
  )
}