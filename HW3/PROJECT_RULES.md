# Project Rules

Project — Lab 5 — Homework 3 — Multi-Room Real-Time Chat & Production Deploy

## Project Structure

- Keep the React and Vite application in `HW3/frontend` and the Express 5 application in `HW3/backend`.
- Keep Firebase sign-in and sign-out in `frontend/src/App.jsx`, Firebase initialization in `frontend/src/firebase.js`, room and message state in `frontend/src/Chat.jsx`, and the Pusher connection lifecycle in `frontend/src/usePusher.js`.
- Keep backend startup and the Firebase guard in `backend/server.cjs`, room routes in `backend/rooms.cjs`, and the Change Stream and Pusher authorization in `backend/realtime.cjs`.
- Keep `PROJECT_RULES.md`, `DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md` at the `HW3` root. Exclude `node_modules/`, `dist/`, and local environment files from Git. Commit the corresponding `.env.example` files with placeholder values.

## Local Setup and Environment

- In PowerShell, run `npm.cmd ci` and `npm.cmd start` from `C:\Lab5\HW3\backend`. In a separate terminal, run `npm.cmd ci` and `npm.cmd run dev` from `C:\Lab5\HW3\frontend`.
- Open the local URL printed by Vite. During development, Vite proxies `/api` to Express on `http://localhost:3000`.
- Keep the MongoDB URI, Pusher secret, and other backend configuration in `backend/.env` locally and in the hosting service's environment settings when deployed.
- Use `frontend/.env.local` locally for the Firebase web config and the Pusher client settings `VITE_PUSHER_KEY` and `VITE_PUSHER_CLUSTER`. Treat every `VITE_` value as visible to the browser.

## Authentication and Room Data

- Use the modular Firebase web SDK for Google sign-in. Send the signed-in user's Firebase ID token with protected requests in the `Authorization: Bearer <token>` header.
- Apply `verifyFirebaseToken` to `/api/me`, the room API, and Pusher channel authorization. Return HTTP `401` for missing or invalid tokens.
- Use the room IDs `community-appeal-hub` and `hen-ho-nhung-khong-yeu` consistently across MongoDB queries, API routes, and Pusher channels.
- Trim and validate message text on the backend. Accept message lengths of 1–1000 after trimming, derive the author from the verified token, and scope message reads and writes to the selected room.

## Real-Time Delivery

- Watch inserts into the MongoDB `messages` collection and filter events to the two known room IDs. Publish each event as `message-created` on `private-room-<roomId>`.
- Sign Pusher subscription requests for known room channels after validating the Firebase token.
- Reuse one Pusher connection for the signed-in chat in each browser tab. When switching rooms, remove the previous room's listeners and unsubscribe from its channel. Disconnect when the chat unmounts.
- Merge message history, send responses, and Pusher events by `_id` so the same message appears once.
- Verify realtime delivery in two tabs. Send at least 20 messages while monitoring the receiving tab and confirm it maintains one Pusher WebSocket. Test a room switch to verify that new messages appear in the corresponding room.

## Responsive Layout and Accessibility

- Use a CSS `@container` query at `600px` of chat container width. Show the room sidebar above `600px` and the collapsible room drawer at `600px` or below.
- Keep `aria-expanded` synchronized with the drawer's open state and use `aria-controls` to associate the toggle with the room navigation.
- Keep interactive controls at least `44 × 44` CSS pixels, show visible keyboard focus, and maintain a message bubble text contrast ratio of at least `4.5:1`.
- Run Lighthouse Accessibility on the signed-in chat and record the score. The assignment target is `95` or higher.

## Deployment and Submission

- Build the React app with `npm.cmd run build` from `frontend`. For the planned Render deployment, serve `frontend/dist` and `/api` from the same Express Web Service.
- Configure the hosted environment variables, allow the hosting service's outbound IP ranges in MongoDB Atlas, and add the deployed hostname in Firebase Authentication's Authorized domains.
- Verify Google sign-in, message persistence in both rooms, and cross-tab realtime delivery on the deployed URL.
- Include the deployed URL, repository link, and Code Contract reference to Part 2, Slide 32 in the submission. Compare the implementation against the slide before marking that check complete.
- Record observed AI failures, fixes, and verification results in `AI_FAILURE_AUDIT.md`. Mark checks with missing evidence as pending.