# Project Rules

Project — Lab 5 — Homework 1 — #JusticeForHimassTanVuu Telemetry Reels Platform

## Project Structure

- Keep the React and Vite app in `frontend/`. Use `frontend/src/App.jsx` for the feed, filters, and endorsement UI. Keep playback logic in `frontend/src/ReelVideo.jsx` and styles in `frontend/src/index.css`.
- Keep the Express 5 API in `backend/server.js` and the Mongoose 8 models in `backend/models/`.
- Keep the repeatable demo seed in `backend/seed-demo.js` and the sample media in `frontend/public/`.
- Keep `PROJECT_RULES.md`, `DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md` at the project root. Exclude `node_modules/`, `dist/`, `.mongo-rs-data/`, and local `.env` files from Git.

## Local Setup

- Use Node.js 20.19+ in the 20.x release line or Node.js 22.12+ for the Vite version used in this project.
- Run the local MongoDB replica set `rs0` on port `27018`. Express uses `mongodb://127.0.0.1:27018/hw1?replicaSet=rs0&directConnection=true` by default. Use `MONGODB_URI` to supply a different connection string.
- From `C:\Lab5\HW1\backend`, run `npm.cmd install`, `node .\seed-demo.js`, and `node .\server.js`. The seed adds missing demo records and preserves existing endorsement counts.
- From `C:\Lab5\HW1\frontend`, run `npm.cmd install` and `npm.cmd run dev`. Open the local URL printed by Vite. The Vite development proxy forwards `/api` requests to Express on port `3000`.

## Reels and Telemetry

- Use a vertical scroll-snap feed. Each clip occupies at least `100dvh`, and each React list item uses the reel's `_id` as its key.
- Use `IntersectionObserver` to play a video when at least 60% is visible and pause it below that threshold. Handle rejected `video.play()` promises and keep the native playback controls available.
- Display `fps`, `verticalRecoilDeg`, and `syncOffsetMs` in the telemetry HUD. Use CSS `@keyframes` for the marquee and respect `prefers-reduced-motion`.
- Derive the filtered reel list from the fetched data and the selected player and stage. Use `AbortController` to cancel the fetch when the component unmounts.
- Label the sample video and synthetic telemetry as demo data. Cite the sources for the PUBG Asia Stars 2026 timeline in `DECOMPOSITION.md`. Mark tournament clip metadata as unverified until it can be checked against the footage.

## API and Endorsements

- Serve `GET /api/v2/reels` as a JSON array of reel records.
- Use `PATCH /api/v2/reels/:id/endorse` with a JSON body containing `voterId` in the current implementation. Reuse the same browser-local `voterId` across reloads and store its hash in `AppealSignature`.
- Enforce a compound unique index on `{ reelId, voterHash }`. Wait for the index to initialize before Express starts accepting requests.
- Create the signature and increment the reel counter with `$inc` in the same MongoDB transaction. Return HTTP `409` on a duplicate-key error (`E11000`). The transaction must roll back any increment for that duplicate request.
- Return HTTP `400` for invalid input and HTTP `404` for a missing reel. On success, return `reelId` and `endorsementCount`. Check the final request and response fields against Part 2, Slide 30 before submission.

## Accessibility and Verification

- Use native buttons and a labeled stage selector. Expose player selection and endorsement state with `aria-pressed`. Provide visible keyboard focus and announce request results with status text.
- Verify that a keyboard user can use the filters, move through the feed, control video playback, and reach and activate the endorsement button. Check that overlays leave focused controls visible on narrow screens.
- Send two requests for the same reel and voter ID. Verify that the first returns HTTP `200`, the second returns HTTP `409`, and the stored count increases by exactly one.
- From `frontend/`, run `npm.cmd run lint` and `npm.cmd run build` before submission. Record observed AI failures, fixes, and verification results in `AI_FAILURE_AUDIT.md`.