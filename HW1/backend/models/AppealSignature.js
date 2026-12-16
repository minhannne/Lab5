const mongoose = require('mongoose');

const appealSignatureSchema = new mongoose.Schema({
  reelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reel',
    required: true,
  },
  voterHash: {
    type: String,
    required: true,
  },
});

appealSignatureSchema.index(
  { reelId: 1, voterHash: 1 },
  { unique: true },
);

module.exports = mongoose.model('AppealSignature', appealSignatureSchema);