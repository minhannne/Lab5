import { Router } from 'express'
import mongoose from 'mongoose'
import Reel from '../models/Reel.js'

const router = Router()
router.get('/', async (_req, res) => {
  const reels = await Reel.find().sort({ _id: 1 }).lean()
  res.json(reels)
})

router.patch('/:id/endorse', async (req, res) => {
  const { id } = req.params

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: 'Invalid reel ID' })
  }

  const updated = await Reel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true },
  )

  if (!updated) {
    return res.status(404).json({ error: 'Reel not found' })
  }

  res.json(updated)
})

export default router