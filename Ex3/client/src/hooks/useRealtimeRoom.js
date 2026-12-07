import { useEffect, useRef } from 'react'
import Pusher from 'pusher-js'

export function useRealtimeRoom(roomId, onMessage) {
  const onMessageRef = useRef(onMessage)

  useEffect(() => {
    onMessageRef.current = onMessage
  }, [onMessage])

  useEffect(() => {
    if (!roomId) return

    const client = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    })

    const channelName = `room-${roomId}`
    const channel = client.subscribe(channelName)
    const handleMessage = (message) => onMessageRef.current(message)

    channel.bind('chat-message', handleMessage)

    return () => {
      channel.unbind('chat-message', handleMessage)
      client.unsubscribe(channelName)
      client.disconnect()
    }
  }, [roomId])
}