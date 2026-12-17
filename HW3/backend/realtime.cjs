const express = require('express');
const Pusher = require('pusher');
const { rooms } = require('./rooms.cjs');

function channelFor(roomId) {
  return `private-room-${roomId}`;
}

function setupRealtime(app, messages, verifyFirebaseToken) {
  const {
    PUSHER_APP_ID: appId,
    PUSHER_KEY: key,
    PUSHER_SECRET: secret,
    PUSHER_CLUSTER: cluster,
  } = process.env;

  if (!appId || !key || !secret || !cluster) {
    throw new Error('Missing Pusher configuration in backend/.env');
  }

  const pusher = new Pusher({ appId, key, secret, cluster, useTLS: true });
  const roomIds = rooms.map((room) => room.id);
  const channels = new Set(roomIds.map(channelFor));

  app.post(
    '/api/pusher/auth',
    verifyFirebaseToken,
    express.urlencoded({ extended: false, limit: '4kb' }),
    (req, res) => {
      const { socket_id: socketId, channel_name: channelName } = req.body || {};

      if (typeof socketId !== 'string' || !/^\d+\.\d+$/.test(socketId)) {
        return res.status(400).json({ error: 'Invalid socket ID' });
      }
      if (!channels.has(channelName)) {
        return res.status(403).json({ error: 'Channel not allowed' });
      }

      res.json(pusher.authorizeChannel(socketId, channelName));
    },
  );

  const stream = messages.watch([
    {
      $match: {
        operationType: 'insert',
        'fullDocument.roomId': { $in: roomIds },
      },
    },
  ]);

  async function forwardMessages() {
    for await (const change of stream) {
      const message = change.fullDocument;
      const channel = channelFor(message.roomId);

      try {
        await pusher.trigger(channel, 'message-created', { message });
        console.log(`Pusher published to ${channel}`);
      } catch (err) {
        console.error(`Pusher publish failed for ${channel}:`, err.message);
      }
    }
  }

  forwardMessages().catch((err) => {
    console.error('MongoDB Change Stream stopped:', err.message);
  });
}

module.exports = { setupRealtime };