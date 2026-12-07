import Message from './models/Message.js'

export function startMessageStream(pusher) {
  const stream = Message.watch([
    { $match: { operationType: 'insert' } },
  ])

  stream.on('change', async ({ fullDocument: message }) => {
    try {
      await pusher.trigger(`room-${message.roomId}`, 'chat-message', {
        _id: message._id.toString(),
        text: message.text,
        senderName: message.senderName,
        createdAt: message.createdAt,
      })
    } catch (error) {
      console.error('Gửi sự kiện Pusher thất bại:', error.message)
    }
  })

  stream.on('error', (error) => {
    console.error('MongoDB Change Stream gặp lỗi:', error.message)
  })

  return stream
}