import mongoose from 'mongoose'
import Reel from './models/Reel.js'

const samples = [
  { id: '67652e6f0c0fe972b6150001', title: 'Reel đầu tiên' },
  { id: '67652e6f0c0fe972b6150002', title: 'Reel thứ hai' },
]

await mongoose.connect(process.env.MONGODB_URI)

try {
  for (const { id, title } of samples) {
    await Reel.updateOne(
      { _id: id },
      { $setOnInsert: { title, videoUrl: '/reel-1.mp4', endorsements: 0 } },
      { upsert: true },
    )
    console.log(`${title} — ID: ${id}`)
  }
} finally {
  await mongoose.disconnect()
}