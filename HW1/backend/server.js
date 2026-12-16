const express = require('express');
const mongoose = require('mongoose');
const AppealSignature = require('./models/AppealSignature');
const app = express();
const port = 3000;
const Reel = require('./models/Reel');
const { createHash } = require('node:crypto');
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.get('/api/v2/reels', async (_req, res) => {
  const reels = await Reel.find().sort({ _id: -1 }).lean();
  res.json(reels);
});
app.patch('/api/v2/reels/:id/endorse', async (req, res) => {
  const { id } = req.params;
  const voterId = typeof req.body?.voterId === 'string'
    ? req.body.voterId.trim()
    : '';

  if (!mongoose.isObjectIdOrHexString(id) || !voterId || voterId.length > 128) {
    return res.status(400).json({ error: 'Invalid reel ID or voter ID' });
  }

  const voterHash = createHash('sha256').update(voterId).digest('hex');

  try {
    const reel = await mongoose.connection.transaction(async (session) => {
      const updatedReel = await Reel.findByIdAndUpdate(
        id,
        { $inc: { endorsementCount: 1 } },
        { new: true, session },
      );

      if (!updatedReel) {
        return null;
      }

      await AppealSignature.create([{ reelId: id, voterHash }], { session });
      return updatedReel;
    });

    if (!reel) {
      return res.status(404).json({ error: 'Reel not found' });
    }

    return res.json({
      reelId: reel.id,
      endorsementCount: reel.endorsementCount,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Reel already endorsed' });
    }

    throw error;
  }
});
async function start() {
const mongoUri =
  process.env.MONGODB_URI ||
  'mongodb://127.0.0.1:27018/hw1?replicaSet=rs0&directConnection=true';
  await mongoose.connect(mongoUri);
  await AppealSignature.init();

  app.listen(port, () => {
    console.log(`MongoDB connected. Backend listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Backend startup failed:', error.message);
  process.exit(1);
});