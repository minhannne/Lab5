# Decomposition

Project — Lab 5 — Homework 1 — #JusticeForHimassTanVuu Telemetry Reels Platform

## Scope

HW1 implements a full-stack vertical Reels feed. The React app displays one
full-height clip at a time, controls playback based on visibility, and shows the
clip's FPS, vertical recoil angle, and sync offset. Viewers can filter reels by
player and tournament stage and endorse each reel once per browser voter ID.

Express 5 exposes the reel and endorsement APIs. Mongoose 8 stores reel
metadata, endorsement counts, and individual endorsement signatures in MongoDB.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `backend/server.js` | Connects to MongoDB, initializes the signature index, and exposes the health, reel list, and endorsement routes. |
| `backend/models/Reel.js` | Defines the reel schema, including video URL, player tags, tournament stage, telemetry, and endorsement count. |
| `backend/models/AppealSignature.js` | Stores `reelId` and `voterHash` and enforces a unique index on the pair. |
| `backend/seed-demo.js` | Adds two demo reels and preserves existing endorsement counts when rerun. |
| `frontend/src/App.jsx` | Fetches reels, derives filter results, renders the HUD, and sends endorsement requests. |
| `frontend/src/ReelVideo.jsx` | Uses `IntersectionObserver` to manage playback and keeps native video controls available. |
| `frontend/src/index.css` | Defines the vertical scroll-snap layout, HUD styles, CSS marquee, and visible focus indicators. |
| `frontend/vite.config.js` | Proxies development requests under `/api` to Express. |

## Reel Loading, Filtering, and Playback

1. React fetches `GET /api/v2/reels` and stores the returned records. An
   `AbortController` cancels the pending request if the component unmounts.
2. The player buttons and stage selector update the selected filters. React
   derives the visible reels directly from those selections and the loaded data.
3. Each reel uses its `_id` as the React key and occupies at least `100dvh`.
   CSS scroll snap aligns the feed with individual reels.
4. `IntersectionObserver` attempts playback when at least 60% of a video is
   visible and pauses the video below that threshold. If autoplay is rejected,
   the viewer can still use the native Play control.
5. The HUD displays the telemetry stored with each reel. CSS animates the
   player label and respects the viewer's reduced-motion preference.

## Endorsement Flow

1. The frontend reads or creates a `voterId` in `localStorage`.
2. It sends the ID in the JSON body of `PATCH /api/v2/reels/:id/endorse`.
3. Express validates the request and hashes the voter ID. Within one MongoDB
   transaction, it increments the reel counter with `$inc` and inserts the
   endorsement signature.
4. If the signature already exists, the compound unique index produces
   `E11000`. The transaction rolls back the increment, and the API returns
   HTTP `409`.
5. On success, the UI displays the count returned by the API. On HTTP `409`,
   the UI reports that the viewer has already endorsed the reel.

## PUBG Asia Stars 2026 — Timeline and Sources

- **17 September 2026** — PUBG Asia Stars 2026 held its first day of matches.
  TanVuu published a player POV broadcast on his own channel.
  [TanVuu's broadcast](https://www.youtube.com/watch?v=UdqbpnvHJlA) · [Inven Global's Day 1 coverage](https://www.invenglobal.com/articles/26248/stream-sniping-allegations-proven-true-krafton-belatedly-identifies-region-and-players-involved)
- **20 September 2026** — KRAFTON provided an update on its review and
  acknowledged that it had shared information before fully verifying it.
  [Tuổi Trẻ's coverage of the update](https://tuoitre.vn/vu-game-thu-han-quoc-to-cao-2-vdv-viet-nam-btc-thua-nhan-voi-vang-trong-cong-bo-thong-tin-100260923000647606.htm)
- **23 September 2026** — PUBG published its investigation findings. KRAFTON
  announced permanent PUBG account bans for Himass and TanVuu and permanently
  barred both players from official esports events organized or approved by
  KRAFTON. [Official PUBG announcement](https://pubg.com/vi/news/11155)

The two demo records share a 60 fps test video. Their recoil angles and sync
offsets are synthetic. The tournament footage's frame rate, vertical recoil
angle, and sync offset remain unverified.

## Implementation and Verification

1. Set up Express, Mongoose, and the local MongoDB replica set.
2. Implement the reel list API and transactional endorsement route. Verify that
   repeated requests return `200` and then `409` and increase the count once.
3. Connect React to the API. Add the vertical feed, playback controls, HUD,
   derived filters, and endorsement button.
4. Seed two demo reels. Verify scrolling, filtering, and repeat endorsements
   in the browser. Run the frontend lint and production build.
5. Finish the keyboard and accessibility checks, verify tournament media
   metadata, and compare the final API contract with Part 2, Slide 30.