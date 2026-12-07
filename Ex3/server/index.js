import express from 'express'
import mongoose from 'mongoose'
import Pusher from 'pusher'
import { initializeApp } from 'firebase-admin/app'
import Message from './models/Message.js'
import messagesRouter from './routes/messages.js'
import { startMessageStream } from './changeStream.js'

const required = [
  'FIREBASE_PROJECT_ID',
  'MONGODB_URI',
  'PUSHER_APP_ID',
  'PUSHER_KEY',
  'PUSHER_SECRET',
  'PUSHER_CLUSTER',
]

const missing = required.filter((name) => !process.env[name])
if (missing.length > 0) {
  throw new Error(`Thiếu biến môi trường: ${missing.join(', ')}`)
}

initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID })

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS: true,
})

const app = express()
app.use(express.json({ limit: '16kb' }))
app.use('/api/rooms', messagesRouter)

await mongoose.connect(process.env.MONGODB_URI)
await Message.init()
startMessageStream(pusher)

app.listen(3001, '127.0.0.1', () => {
  console.log('API đang chạy tại http://127.0.0.1:3001')
})