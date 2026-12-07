import mongoose from 'mongoose'

const reelSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  videoUrl: { type: String, required: true },
  endorsements: { type: Number, default: 0, min: 0 },
})

export default mongoose.model('Reel', reelSchema)