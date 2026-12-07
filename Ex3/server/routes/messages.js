import { Router } from 'express'
import Message from '../models/Message.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

router.use(requireAuth)

router.param('roomId', (req, res, next, roomId) => {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(roomId)) {
    return res.status(400).json({ error: 'Mã phòng không hợp lệ.' })
  }

  next()
})

router.get('/:roomId/messages', async (req, res) => {
  const messages = await Message.find({ roomId: req.params.roomId })
    .select('text senderName createdAt')
    .sort({ createdAt: -1, _id: -1 })
    .limit(50)
    .lean()

  res.json(messages.reverse())
})

router.post('/:roomId/messages', async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : ''

  if (!text || text.length > 1000) {
    return res.status(400).json({ error: 'Tin nhắn phải có từ 1 đến 1000 ký tự.' })
  }

  const message = await Message.create({
    roomId: req.params.roomId,
    senderUid: req.user.uid,
    senderName: req.user.name?.trim() || 'Người dùng',
    text,
  })

  res.status(201).json({
    _id: message.id,
    text: message.text,
    senderName: message.senderName,
    createdAt: message.createdAt,
  })
})

export default router