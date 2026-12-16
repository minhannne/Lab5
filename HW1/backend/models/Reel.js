const mongoose = require('mongoose');

const telemetrySchema = new mongoose.Schema(
  {
    fps: { type: Number, required: true },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true },
  },
  { _id: false },
);

const reelSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  videoUrl: { type: String, required: true },
  playerTags: [{ type: String, enum: ['Himass', 'TanVuu'] }],
  stage: { type: String, required: true, trim: true },
  telemetry: { type: telemetrySchema, required: true },
  endorsementCount: { type: Number, default: 0, min: 0 },
});

module.exports = mongoose.model('Reel', reelSchema);
