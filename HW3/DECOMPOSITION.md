# Decomposition

Project — Lab 5 — Homework 3 — Multi-Room Real-Time Chat & Production Deploy

## Scope

HW3 implements a real-time chat application with React, Express 5, Firebase Authentication, MongoDB Atlas, and Pusher Channels. Users sign in with Google and can read or send messages in two rooms.

| Room | Room ID |
| --- | --- |
| Community Appeal Hub | `community-appeal-hub` |
| Hẹn Hò Nhưng Không Yêu | `hen-ho-nhung-khong-yeu` |

MongoDB stores message history by room. Pusher delivers newly inserted messages to browsers subscribed to the corresponding room.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `frontend/src/App.jsx` | Tracks Firebase sign-in state, provides Google sign-in and sign-out, and mounts the chat after sign-in. |
| `frontend/src/firebase.js` | Initializes the modular Firebase SDK and exports the auth instance and Google provider. |
| `frontend/src/Chat.jsx` | Loads the room list and message history, sends messages, and displays the active room. Merges history, send responses, and realtime messages by `_id`. |
| `frontend/src/usePusher.js` | Opens a Pusher connection for the signed-in chat, sends a Firebase ID token to the channel authorization endpoint, and disconnects on cleanup. |
| `frontend/src/index.css` | Defines the responsive room drawer, minimum control sizes, focus styles, and message bubble colors. |
| `frontend/index.html` | Sets the page language to Vietnamese and the title to `HW3 Chat`. |
| `frontend/vite.config.js` | Proxies local `/api` requests to the Express server on port `3000`. |
| `backend/server.cjs` | Verifies Firebase ID tokens, opens a shared MongoDB client, creates the message index, mounts the API, and serves the built React files from `frontend/dist`. |
| `backend/rooms.cjs` | Defines the two rooms, validates room IDs and message text, and reads and writes messages in MongoDB. |
| `backend/realtime.cjs` | Authorizes subscriptions to known private room channels and publishes new messages from a MongoDB Change Stream. |
| `backend/.env.example` and `frontend/.env.example` | Document environment variable names. The frontend example still needs `VITE_PUSHER_KEY` and `VITE_PUSHER_CLUSTER` to match the implementation. |
| `AI_FAILURE_AUDIT.md` | Records three issues from the AI-assisted walkthrough, their fixes, and the observed verification results. |

## HTTP API Contract

Except for `/api/health`, the endpoints below require a Firebase ID token in the `Authorization: Bearer <token>` header. The Express guard returns `401` when the token is missing or invalid.

| Endpoint and input | Output and behavior |
| --- | --- |
| `GET /api/health` | Returns `200` with `{ status: "ok" }`. |
| `GET /api/me` | Returns `200` with `{ uid }` from the verified Firebase token. |
| `GET /api/rooms` | Returns `200` with `{ rooms }`. Each room has an `id` and a `name`. |
| `GET /api/rooms/:roomId/messages` | Returns `200` with `{ messages }` containing up to the 50 most recent messages in that room, ordered oldest to newest. Returns `404` for an unknown room. |
| `POST /api/rooms/:roomId/messages` with JSON `{ text }` | Trims the message and accepts a length of 1–1000. Derives the author from the verified token, saves the message, and returns `201` with `{ message }`. Returns `400` for invalid text or `404` for an unknown room. |
| `POST /api/pusher/auth` with form fields `socket_id` and `channel_name` | Returns `200` with a signed Pusher authorization response for a known private room channel. Returns `400` for an invalid socket ID and `403` for a channel outside the room list. |

A message returned by the API contains `_id`, `roomId`, `text`, `author: { uid, name }`, and `createdAt`. MongoDB stores these messages in the `messages` collection, indexed by `roomId`, `createdAt`, and `_id`.

## Realtime Lifecycle

1. After Google sign-in, React requests the room list and opens one Pusher connection for the signed-in tab.
2. The active room subscribes to `private-room-<roomId>`. The Pusher client sends the socket ID, channel name, and Firebase ID token to `/api/pusher/auth`.
3. When a user sends a message, Express validates the text and inserts the document into MongoDB.
4. A Change Stream on `messages` filters for inserts whose `fullDocument.roomId` matches one of the two rooms. The backend publishes `message-created` with `{ message }` to the matching private channel.
5. React merges the received message by `_id`. This keeps a message from appearing twice when the sender receives both the `POST` response and the Pusher event. The room reloads history when the subscription succeeds.
6. Switching rooms removes the previous channel listeners and unsubscribes from that channel. The next room uses the same Pusher connection. Signing out unmounts the chat and disconnects the client.

## Responsive Layout and Accessibility

- The chat uses `@container chat (max-width: 600px)`. The room navigation appears as a sidebar above `600px` and as a collapsible drawer at `600px` or below, measured against the chat container.
- The drawer button uses `aria-controls` to identify the room navigation and `aria-expanded` to report its open or closed state. Room buttons use `aria-pressed` to indicate the active room.
- Buttons and text inputs have minimum dimensions of `44 × 44` CSS pixels and visible keyboard focus styles.
- The message bubble uses `#17233a` text on `#e8f0ff`, for approximately `13.71:1` contrast.
- The assignment requires a Lighthouse Accessibility score of at least `95`.

## Implementation and Verification

1. Run `npm.cmd start` from `backend` and `npm.cmd run dev` from `frontend`. Sign in with Google and verify that the authenticated chat loads.
2. Verify that `/api/me` returns `401` for missing and invalid tokens, and `200` for a valid Firebase ID token.
3. Send a different message in each room. Reload the page and verify that each message remains in its original room.
4. Open two signed-in tabs in the same room. Send at least 20 messages from the first tab and verify that the second tab receives each message once. In Chrome DevTools, use `Network → Socket` and filter by `pusher.com` to confirm one Pusher WebSocket in the receiving tab throughout the test.
5. Switch one tab to the other room. Send another message and verify that only tabs subscribed to the sending room receive it live.
6. Test the drawer above and below the `600px` container breakpoint. Check that `aria-expanded` changes when the drawer opens and closes, then run Lighthouse Accessibility while signed in.
7. Run `npm.cmd run build` from `frontend`. For the planned Render deployment, use one Express Web Service to serve `frontend/dist` and the API from the same origin. Configure environment variables in Render, allow the service's outbound IP ranges in Atlas, and authorize the deployed domain in Firebase. Repeat the sign-in, room, and realtime checks on the live URL.

## Evidence Limits

Local testing confirmed Google sign-in, token rejection and acceptance, room-specific message persistence, and cross-tab realtime delivery. The exact WebSocket count and Lighthouse score still need to be recorded. Live deployment verification and comparison with the Code Contract in Part 2, Slide 32 are pending.