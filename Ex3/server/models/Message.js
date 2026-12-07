import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, match: /^[a-zA-Z0-9_-]{1,64}$/ },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, trim: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
)

export default mongoose.model('Message', messageSchema)