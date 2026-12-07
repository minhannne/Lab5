import { getAuth } from 'firebase-admin/auth'

export async function requireAuth(req, res, next) {
  const authorization = req.get('Authorization') ?? ''
  const match = /^Bearer\s+(\S+)$/i.exec(authorization)

  if (!match) {
    return res.status(401).json({ error: 'Thiếu Firebase ID token.' })
  }

  try {
    req.user = await getAuth().verifyIdToken(match[1])
  } catch {
    return res.status(401).json({
      error: 'Firebase ID token không hợp lệ hoặc đã hết hạn.',
    })
  }

  next()
}