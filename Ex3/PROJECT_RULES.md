# Project Rules

Project — Lab 5 — Exercise 3 (`Ex3`), sections 2.1 and 2.2

## Project Structure

- Keep the React and Vite app in `Ex3/client`. Use `src/App.jsx` for sign-in state, `src/ChatRoom.jsx` for chat history and message composition, `src/firebase.js` for Firebase Auth, and `src/hooks/useRealtimeRoom.js` for the Pusher connection.
- Keep the Express 5 and Mongoose 8 app in `Ex3/server`. Use `index.js` to initialize services and start the API, `models/Message.js` for the schema, `middleware/requireAuth.js` for token verification, `routes/messages.js` for the API, and `changeStream.js` to publish MongoDB inserts.
- Open the chat at `/` on the URL printed by Vite. Forward `/api` requests to `http://127.0.0.1:3001` through the Vite proxy.

## Local Setup

- Run the backend and frontend in separate PowerShell terminals with Node.js 22.12 or later:

  ```powershell
  Set-Location 'C:\Lab5\Ex3\server'
  npm.cmd ci
  node --env-file=.env .\index.js
  ```

  ```powershell
  Set-Location 'C:\Lab5\Ex3\client'
  npm.cmd ci
  npm.cmd run dev
  ```

- Use a MongoDB Atlas cluster or a MongoDB replica set for Change Streams. Enable the Google sign-in provider and authorize `localhost` in the Firebase project for local testing.
- Store `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, `VITE_PUSHER_KEY`, and `VITE_PUSHER_CLUSTER` in `client/.env.local`.
- Store `FIREBASE_PROJECT_ID`, `MONGODB_URI`, `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, and `PUSHER_CLUSTER` in `server/.env`. Use the same Firebase project and Pusher app on both sides. Keep local environment files, credentials, and ID tokens out of Git and screenshots.

## Authentication and Realtime Frontend

- Use the Firebase Modular SDK with `initializeApp`, `getAuth`, and `signInWithPopup`. Show room `general` after sign-in.
- Send a Firebase ID token in `Authorization: Bearer <token>` when reading or sending messages.
- Subscribe to `room-${roomId}` and listen for `chat-message`. Keep the connection effect dependencies at `[roomId]`. Use a ref to call the latest message handler.
- During cleanup, unbind the handler, unsubscribe from the room, and disconnect the Pusher client.
- Use each MongoDB `_id` as the React key and deduplicate messages by that ID when merging history with live events. Disable the send controls while the request is pending and show an error if it fails.

## Message Data and API

- Store `roomId`, `senderUid`, `senderName`, `role`, and `text` in the message schema. Enable `timestamps: true` and use `user` as the default role.
- Protect `GET` and `POST /api/rooms/:roomId/messages` with Firebase Admin `verifyIdToken()`. Return `401` for a missing or invalid token.
- Return up to 50 recent messages in chronological order. For POST requests, accept trimmed text from 1 to 1,000 characters, derive sender identity from verified token claims, and return `201` when the insert succeeds. Return `400` for invalid room IDs or message text.
- Watch inserts with `Message.watch()`. Publish `_id`, `text`, `senderName`, and `createdAt` in the `chat-message` event for the matching room.

## Verification

- Sign in with Google and confirm that loading chat history returns `200`. Call the same API without a token and confirm that it returns `401`.
- Open `general` in two tabs. Send a message in the first tab and confirm that it appears in the second without refreshing. Reload the second tab and confirm that the same message is still in the history.
- With one chat tab open, sign out and check the Pusher Debug Console for `Disconnection` and `Vacated`.
- Run `npm.cmd run lint` and `npm.cmd run build` from `Ex3/client` before submission. Record observed failures, fixes, and verification results in `AI_FAILURE_AUDIT.md`.