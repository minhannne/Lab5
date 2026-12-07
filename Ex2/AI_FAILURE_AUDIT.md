# AI Failure Audit

Project — Lab 5 — Exercise 1.1 and Exercise 1.2

## Failure 1 — The Reels component was missing a route

### Detection

The user opened the frontend and saw the Lab 4 SwipeDeck screen. A review of `App.jsx` showed that the app still rendered `FairPlayAppealPortal` and had no `/reels` route.

### Cause

The initial implementation created `ReelCard.jsx` but did not connect it to a page. The instructions mentioned `/reels` before the route was in place.

### Fix

Added the `/reels` route in `App.jsx` and rendered the new component there. Kept the Lab 4 screens available through the existing portal.

### Verification

The user confirmed that `/reels` displayed “Reel đầu tiên” after the route was added. The final `App.jsx` maps `/reels` to `ReelsPage`, which fetches the reel list from the backend.

### Lesson

When introducing a page, wire the component into the router and verify its URL before adding media or asking the user to test interactions.

## Failure 2 — A stale variable reference caused a React render error

### Detection

Chrome DevTools showed `ReferenceError: sampleReel is not defined` in `App.jsx` during the change from one sample reel to a list.

### Cause

The sample data declaration changed from `sampleReel` to `sampleReels` while the render code still referenced the old variable name.

### Fix

Rendered the sample list with `sampleReels.map(...)`, passing each item to `ReelCard` with a stable key. The final version renders API results and uses each reel’s MongoDB `_id` as its key.

### Verification

The user confirmed that both reels were accessible by scrolling. DevTools found two video elements, and the playback check confirmed that switching to the second reel paused the first. Review of the final `App.jsx` confirmed that the old `sampleReel` reference was gone.

### Lesson

Update the declaration and all references together when changing a data structure. Reload the page and check the console to distinguish a current error from an earlier log entry.

## Failure 3 — The PowerShell concurrency test could not report the counter difference

### Detection

The first script that sent ten concurrent `PATCH` requests failed when it evaluated `$after - $before`. PowerShell reported that `System.Object[]` had no `op_Subtraction` method.

### Cause

The script piped the API response directly from `Invoke-RestMethod` into the filter. In the user’s shell, this left an array of endorsement values where the subtraction expected one number per reading.

### Fix

Captured each `GET /api/v2/reels` response in a variable before filtering by the target reel’s `_id`. Read the selected reel’s `endorsements` value before and after sending the ten requests.

### Verification

The user reran the corrected script and confirmed `Tang: 10`. Review of `routes/reels.js` confirmed that the endpoint uses `findByIdAndUpdate` with `$inc: { endorsements: 1 }`.

### Lesson

Select the individual record and confirm that the test compares scalar values before calculating a difference. Separate failures in the test script from failures in the endpoint.

## Other validation

- The user confirmed that scrolling snapped into place on both reels and that playback switched to the visible reel.
- Code review confirmed `100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`, the `0.75` visibility threshold, and a CSS marquee implemented with `@keyframes`.
- The user confirmed that the native endorsement button updated the count and that the new count persisted after reloading the page.
- Code review confirmed that the Mongoose schema defines `endorsements` as a number with a default of `0` and a minimum of `0`.
- Chrome DevTools showed `96.0 fps` at the time of capture. The user reported that the displayed frame rate stayed at or above 60 fps while scrolling in the local test.

## Evidence limits

Verification covered the local development setup, two seeded reels sharing one MP4, and one successful batch of ten concurrent requests. The FPS reading is a local observation from Chrome DevTools. A production build and migration of historical `likes` data were outside the verification scope.