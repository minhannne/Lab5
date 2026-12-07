import mongoose from 'mongoose'

const { MONGODB_URI } = process.env
if (!MONGODB_URI) throw new Error('MONGODB_URI missing')

await mongoose.connect(MONGODB_URI)

try {
  const profiles = mongoose.connection.db.collection('profiles')

  for (const name of ['An', 'Minh', 'Linh']) {
    await profiles.updateOne(
      { name },
      { $setOnInsert: { name } },
      { upsert: true },
    )
  }

  console.log('Đã thêm hồ sơ mẫu: An, Minh, Linh')
} finally {
  await mongoose.disconnect()
}