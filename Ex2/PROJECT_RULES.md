# Project Rules

Project — Lab 5 — Exercise 1.1 and Exercise 1.2

## Project Structure

- Keep the React and Vite app in `Ex2/frontend`. Use `src/App.jsx` for
  routing and loading the reel list, `src/components/ReelCard.jsx` for
  each reel, and `src/index.css` for shared styles.
- Keep the Express 5 and Mongoose 8 app in `Ex2/backend`. Use `server.js`
  to configure Express and connect to MongoDB, `models/Reel.js` for the
  schema, `routes/reels.js` for the API, and `seed-reels.js` for demo data.
- Serve the Reels page at `/reels`. Use Vite's `/api` proxy to forward
  requests to the backend at `http://127.0.0.1:3000`.
- Store the demo MP4 at `frontend/public/reel-1.mp4`. Use `/reel-1.mp4`
  as its URL in the seed records.

## Local Setup

- From `C:\Lab5\Ex2\frontend`, run `npm.cmd install` and
  `npm.cmd run dev`. Open `/reels` on the local URL printed by Vite.
- From `C:\Lab5\Ex2\backend`, run `npm.cmd ci`. Start the backend and
  seed the demo records from separate PowerShell terminals:

  ```powershell
  node --env-file="C:\Lab4\HW4\backend\.env" server.js
  ```

  ```powershell
  node --env-file="C:\Lab4\HW4\backend\.env" seed-reels.js
  ```

- Keep `MONGODB_URI` in the backend environment configuration. Keep
  connection strings out of source files and screenshots.
- Seed with stable IDs and `$setOnInsert` so that running the seed
  again preserves existing endorsement counts.

## Reels Layout and Playback

- Set the feed height to `100dvh` and use
  `scroll-snap-type: y mandatory`. Give each reel the full feed height
  and use `scroll-snap-align: start`.
- Use `object-fit: cover` to fill each reel frame. Use `muted` and
  `playsInline` for inline autoplay.
- Observe each reel with `IntersectionObserver` at a threshold of
  `0.75`. Call `play()` when `intersectionRatio` reaches `0.75` and
  pause the video below that threshold. Handle rejected play promises
  and disconnect the observer when the component unmounts.
- Use CSS `@keyframes` for the scrolling text. Respect
  `prefers-reduced-motion` and use native HTML buttons for actions.

## Reel Data and Endorsements

- Store `endorsements` as a number with `default: 0` and `min: 0`.
- Use `async/await` for Mongoose operations. Connect using `MONGODB_URI`.
- Use `GET /api/v2/reels` to load the feed. Use each reel's MongoDB
  `_id` as its React key and display the stored endorsement count.
- Use `PATCH /api/v2/reels/:id/endorse` to add one endorsement. Update
  the count with `findByIdAndUpdate` and `$inc: { endorsements: 1 }`
  in a single database operation. Return the updated reel.
- Return HTTP `400` for an invalid reel ID and HTTP `404` for a valid
  ID that has no matching reel.
- Disable the reel's endorsement button while its request is pending.
  Display the count returned by the API and show an error if the
  request fails.

## Verification

- Open `/reels` and confirm that scrolling snaps from one reel to the
  next. Verify that the visible video plays and the previous one pauses.
- Confirm that the scrolling text appears and that the endorsement
  button works with the mouse and with `Tab` followed by `Enter`.
- Click **Ủng hộ** once, reload the page, and confirm that the updated
  count persists.
- Record one reel's count, send ten concurrent `PATCH` requests to
  that reel, and verify that the count increases by exactly ten.
- Use Chrome DevTools to observe FPS while scrolling. Record the
  result together with the browser and viewport used for the test.
- Run `npm.cmd run lint` and `npm.cmd run build` from `Ex2/frontend`
  before submission. Record observed failures, fixes, and verification
  results in `AI_FAILURE_AUDIT.md`.