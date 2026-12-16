const mongoose = require('mongoose');
const Reel = require('./models/Reel');

const demoReels = [
  {
    _id: '000000000000000000000001',
    title: 'Clip kiem thu API',
    videoUrl: '/demo-reel.mp4',
    playerTags: ['Himass'],
    stage: 'Demo',
    telemetry: { fps: 60, verticalRecoilDeg: 2.5, syncOffsetMs: 0 },
  },
  {
    _id: '000000000000000000000002',
    title: 'Clip kiểm thử cuộn',
    videoUrl: '/demo-reel.mp4',
    playerTags: ['TanVuu'],
    stage: 'Demo 2',
    telemetry: { fps: 60, verticalRecoilDeg: 3.2, syncOffsetMs: 12 },
  },
];

async function seed() {
  const mongoUri =
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27018/hw1?replicaSet=rs0&directConnection=true';

  await mongoose.connect(mongoUri);

  try {
    for (const { _id, ...fields } of demoReels) {
      await Reel.updateOne(
        { _id },
        { $setOnInsert: { ...fields, endorsementCount: 0 } },
        { upsert: true, runValidators: true },
      );
    }

    console.log('2 demo reels ready');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});