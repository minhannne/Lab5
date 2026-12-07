import express from 'express'
import mongoose from 'mongoose'
import reelsRouter from './routes/reels.js'
const { MONGODB_URI } = process.env

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI missing')
}

const Profile = mongoose.model(
  'Profile',
  new mongoose.Schema({
    name: { type: String, required: true, trim: true },
  }),
)

const Swipe = mongoose.model(
  'Swipe',
  new mongoose.Schema({
    profileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    type: {
      type: String,
      enum: ['LIKE', 'PASS', 'UP'],
      required: true,
    },
  }, { timestamps: true }),
)

const app = express()
app.use(express.json())
app.use('/api/v2/reels', reelsRouter)
app.get('/api/profiles', async (_req, res) => {
  const profiles = await Profile.find().lean()
  res.json(profiles)
})

app.post('/api/swipe', async (req, res) => {
  try {
    const { profileId, type } = req.body ?? {}
    const record = await Swipe.create({ profileId, type })
    res.status(201).json(record)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})
const startedAt = Date.now()
const appealDeadlines = new Map([
  ['himass', startedAt + 15 * 60 * 1000],
  ['tanvuu', startedAt + 20 * 60 * 1000],
])

app.get('/api/dossiers/:user/sla', (req, res) => {
  const deadlineAt = appealDeadlines.get(req.params.user.toLowerCase())

  if (deadlineAt === undefined) {
    return res.status(404).json({ error: 'Dossier not found' })
  }

  res.set('Cache-Control', 'no-store')
  res.json({
    deadlineAt,
    serverNow: Date.now(),
  })
})
await mongoose.connect(MONGODB_URI)

app.listen(3000, '127.0.0.1', () => {
  console.log('API ready at http://127.0.0.1:3000')
})