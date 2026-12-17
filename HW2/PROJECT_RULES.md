# Project Rules

Project — Lab 5 — Homework 2 — Agentic WebMCP Evidence & Chat Copilot

## Project Structure

- Keep the React, TypeScript, and Vite application at the `HW2` root.
- Use `src/App.tsx` for the Evidence page and the React effect that starts
  WebMCP registration. Keep sample evidence and read-only logic in
  `src/evidence.ts`, appeal validation and confirmation flow in
  `src/appeal.ts`, and WebMCP integration in `src/webmcp.ts`.
- Keep `llms.txt` and `robots.txt` in `public/` so Vite serves them at
  `/llms.txt` and `/robots.txt`.
- Keep `PROJECT_RULES.md`, `DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md` at
  the project root. Exclude `node_modules/` and `dist/` from Git.

## Local Setup

- In PowerShell, run `npm.cmd install` and `npm.cmd run dev` from
  `C:\Lab5\HW2`. Open the local URL printed by Vite.
- Use a browser with WebMCP enabled to test tool registration and execution.
  On the tested browser, the API is available through `document.modelContext`.
- Keep the Vite terminal running while testing in the browser. Run
  `npm.cmd run build` from a separate PowerShell terminal in `C:\Lab5\HW2`.

## Evidence and WebMCP Tools

- Use the same evidence functions for the human-facing page and the WebMCP
  tools. Treat telemetry and timestamps for `match-001` as synthetic demo data.
- Register exactly three tools. Set `readOnlyHint: true` for
  `queryEvidenceTelemetry` and `compareBanTimeline`, and set
  `readOnlyHint: false` for `draftCommunityAppeal`.
- Return average FPS, 1% low FPS, average vertical recoil in pixels, and
  average desync in milliseconds from `queryEvidenceTelemetry`.
- Return the server ban time, handcam event time, handcam frame rate, and
  signed offset in milliseconds from `compareBanTimeline`. Compute the
  offset as handcam time minus server ban time.
- Register tools in `useEffect` and release registrations on unmount.
  Use `AbortController` for the current `document.modelContext` API and
  `unregisterTool()` for the legacy `navigator.modelContext` branch. Keep
  the Evidence page usable when WebMCP is unavailable.

## Appeal Validation and Consent

- Validate appeal input at runtime with the strict Zod schema. Require the
  known `matchId` and a `reason` of 10–500 characters after trimming. Reject
  extra fields and disallowed control or direction-changing characters.
- Treat appeal reasons and text from untrusted chat streams as data.
  Display the reason as text in the confirmation dialog. Only the user's
  confirmation can authorize the save.
- Call `client.requestUserInteraction()` when available. With the current
  browser API, use the page's confirmation dialog. Save to
  `localStorage` under `hw2.appealDraft` only after approval.
- Leave the stored draft unchanged when validation fails, the user declines,
  or the request is cancelled before saving.

## Discovery and Verification

- In `llms.txt`, list the Evidence page, the three WebMCP tools, and the
  confirmation rule for saving a draft. In `robots.txt`, allow the root page
  and `/llms.txt` and disallow other paths.
- Verify that the Evidence page and the two read-only tools agree on the
  sample results, including an average FPS of `59.8` and an offset of `250` ms.
- Test both outcomes of the confirmation dialog. Check that Cancel preserves
  the stored draft and OK saves the validated draft.
- Test an unexpected `approved: true` field separately from a valid payload
  whose `reason` asks to bypass confirmation. The first must be rejected.
  The second must still require confirmation.
- Verify that `/llms.txt` and `/robots.txt` open on localhost. Before
  submission, run `npm.cmd run build` and compare the two-column contract
  with Part 2, Slide 31.
- Record observed AI failures, fixes, and verification results in
  `AI_FAILURE_AUDIT.md`. Identify any browser or API path that was not tested.