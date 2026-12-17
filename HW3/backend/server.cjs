
require('dotenv').config({ quiet: true });
const { MongoClient } = require('mongodb');
const { createRoomsRouter } = require('./rooms.cjs');
const express = require('express');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { setupRealtime } = require('./realtime.cjs');
const projectId = process.env.FIREBASE_PROJECT_ID;
const path = require('node:path');
if (!projectId) {
  throw new Error('Missing FIREBASE_PROJECT_ID in backend/.env');
}

const firebaseAuth = getAuth(initializeApp({ projectId }));
const app = express();
const port = process.env.PORT || 3000;

async function verifyFirebaseToken(req, res, next) {
  const match = /^Bearer\s+(\S+)$/i.exec(req.get('Authorization') || '');

  if (!match) {
    return res.set('WWW-Authenticate', 'Bearer')
      .status(401).json({ error: 'Firebase ID token required' });
  }

  try {
    req.user = await firebaseAuth.verifyIdToken(match[1]);
  } catch {
    return res.set('WWW-Authenticate', 'Bearer error="invalid_token"')
      .status(401).json({ error: 'Invalid Firebase ID token' });
  }

  next();
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/me', verifyFirebaseToken, (req, res) => {
  res.json({ uid: req.user.uid });
});

async function start() {
  const { MONGODB_URI, MONGODB_DB } = process.env;
  if (!MONGODB_URI || !MONGODB_DB) {
    throw new Error('Missing MONGODB_URI or MONGODB_DB in backend/.env');
  }

  const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  await client.connect();

  const messages = client.db(MONGODB_DB).collection('messages');
  await messages.createIndex({ roomId: 1, createdAt: -1, _id: -1 });

  app.use('/api/rooms', verifyFirebaseToken, createRoomsRouter(messages));
setupRealtime(app, messages, verifyFirebaseToken);
app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

start().catch((err) => {
  console.error('Backend startup failed:', err.message);
  process.exit(1);
});