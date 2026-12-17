import { useEffect, useState } from 'react'
import Pusher from 'pusher-js'

export function usePusher(user) {
  const [client, setClient] = useState(null)

  useEffect(() => {
    let cancelled = false
    let connection

    // Chờ lượt kiểm tra setup và cleanup của React Strict Mode.
    queueMicrotask(() => {
      if (cancelled) return

      connection = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
        cluster: import.meta.env.VITE_PUSHER_CLUSTER,
        forceTLS: true,
        enabledTransports: ['ws', 'wss'],
        channelAuthorization: {
          async customHandler({ socketId, channelName }, done) {
            try {
              const token = await user.getIdToken()
              const response = await fetch('/api/pusher/auth', {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: new URLSearchParams({
                  socket_id: socketId,
                  channel_name: channelName,
                }),
              })

              if (!response.ok) {
                throw new Error(`Pusher auth trả về HTTP ${response.status}`)
              }

              done(null, await response.json())
            } catch (error) {
              done(error, null)
            }
          },
        },
      })

      setClient(connection)
    })

    return () => {
      cancelled = true
      connection?.disconnect()
    }
  }, [user])

  return client
}