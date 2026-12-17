const express = require('express');

const rooms = [
  { id: 'community-appeal-hub', name: 'Community Appeal Hub' },
  { id: 'hen-ho-nhung-khong-yeu', name: 'Hẹn Hò Nhưng Không Yêu' },
];

function createRoomsRouter(messages) {
  const router = express.Router();

  router.get('/', (_req, res) => {
    res.json({ rooms });
  });

  router.param('roomId', (_req, res, next, roomId) => {
    if (!rooms.some((room) => room.id === roomId)) {
      return res.status(404).json({ error: 'Room not found' });
    }
    next();
  });

  router.get('/:roomId/messages', async (req, res) => {
    const recent = await messages
      .find({ roomId: req.params.roomId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(50)
      .toArray();

    res.json({ messages: recent.reverse() });
  });

  router.post('/:roomId/messages', express.json({ limit: '8kb' }), async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

    if (text.length < 1 || text.length > 1000) {
      return res.status(400).json({ error: 'Message must have 1–1000 characters' });
    }

    const message = {
      roomId: req.params.roomId,
      text,
      author: {
        uid: req.user.uid,
        name: req.user.name || 'Thành viên',
      },
      createdAt: new Date(),
    };

    const { insertedId } = await messages.insertOne(message);
    res.status(201).json({ message: { ...message, _id: insertedId } });
  });

  return router;
}

module.exports = { createRoomsRouter, rooms };