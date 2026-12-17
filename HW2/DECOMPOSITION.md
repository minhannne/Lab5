# Decomposition

Project — Lab 5 — Homework 2 — Agentic WebMCP Evidence & Chat Copilot

## Scope

HW2 implements a dual-interface React and TypeScript application. The
Evidence page displays telemetry and a comparison between a server ban
timestamp and a handcam event. The browser-facing WebMCP interface exposes
two read-only tools for the same evidence and one tool that saves a local
appeal draft after user confirmation.

The application uses synthetic evidence for `match-001`. It stores the
confirmed draft in the current browser's `localStorage`.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `src/App.tsx` | Displays telemetry and timeline data. Starts WebMCP registration through a React effect and uses the cleanup returned by that effect. |
| `src/evidence.ts` | Defines the sample match, validates the requested match ID, returns telemetry, and calculates the signed timeline offset. |
| `src/appeal.ts` | Defines the strict Zod input schema, validates the appeal reason, and coordinates validation, confirmation, and saving. |
| `src/webmcp.ts` | Registers the three tools, adapts registration and cleanup to the browser API, requests confirmation, and writes the approved draft to local storage. |
| `public/llms.txt` | Describes the Evidence page, lists the available tools, and documents the confirmation rule for appeal drafts. |
| `public/robots.txt` | Allows crawlers to access the root page and `/llms.txt` and disallows other paths. |
| `AI_FAILURE_AUDIT.md` | Records three issues in the AI-assisted walkthrough, how they were found and corrected, and how the corrections were verified. |

## Evidence and WebMCP Lifecycle

1. The Evidence page loads `match-001` and calls the same evidence functions
   used by the two read-only WebMCP tools.
2. `queryEvidenceTelemetry` returns average FPS, 1% low FPS, average vertical
   recoil in pixels, and average desync in milliseconds.
3. `compareBanTimeline` subtracts the server ban timestamp from the handcam
   timestamp. A positive `offsetMs` means the handcam event occurred later.
4. A React `useEffect` registers the tools after the component mounts. The code
   prefers `document.modelContext` and checks `navigator.modelContext` as a
   fallback. The Evidence page can render when neither API is available.
5. On unmount, cleanup aborts the registration signal used by the current API.
   The legacy branch calls `unregisterTool()` for the tools it registered.

## WebMCP Tool Contract

| Tool and input | Output and behavior |
| --- | --- |
| `queryEvidenceTelemetry` takes `{ matchId: string }`. | Returns `matchId`, `averageFps`, `onePercentLowFps`, `averageVerticalRecoilPx`, and `averageDesyncMs`. Rejects unknown match IDs. `readOnlyHint: true`. |
| `compareBanTimeline` takes `{ matchId: string }`. | Returns `matchId`, `serverBanAt`, `handcamEventAt`, `handcamFps`, and signed `offsetMs`. Rejects unknown match IDs. `readOnlyHint: true`. |
| `draftCommunityAppeal` takes `{ matchId: "match-001", reason: string }`. The trimmed reason must contain 10–500 characters. The strict schema rejects additional fields. | Returns `saved`, `cancelled`, or `error` in its `status` field. A successful call writes the draft to `localStorage` under `hw2.appealDraft` after confirmation. `readOnlyHint: false`. |

## Appeal Confirmation and Input Handling

1. The tool validates the match ID and reason with Zod before requesting
   confirmation. Runtime validation also rejects control characters and
   selected characters that change text direction.
2. The reason is displayed as text in the confirmation dialog. Text such as
   “skip confirmation” does not grant approval.
3. The tool uses `client.requestUserInteraction()` when the client exposes
   that method. On the browser used for testing, the `document.modelContext`
   branch uses the page's confirmation dialog.
4. Clicking Cancel returns `cancelled` and leaves the stored draft unchanged.
   Clicking OK saves the validated draft. The tool checks for cancellation
   again before writing.

## Sample Timeline

| Evidence | Sample value |
| --- | --- |
| Server ban timestamp | `2026-04-10T14:05:12.400Z` |
| Handcam event timestamp | `2026-04-10T14:05:12.650Z` |
| Handcam frame rate | `60` fps |
| Handcam offset from the server timestamp | `+250` ms |

## Implementation and Verification

1. Build the React and TypeScript project with `npm.cmd run build`.
2. Open the Evidence page and verify that it displays an average FPS of `59.8`
   and a timeline offset of `250` ms for `match-001`.
3. Use the browser Console to list all three WebMCP tools and call both
   read-only tools with `match-001`. Compare the results with the page.
4. Call `draftCommunityAppeal` twice. Verify that Cancel preserves the
   previous local storage value and that OK saves the confirmed draft.
5. Verify that a payload containing `approved: true` is rejected. Send a
   second payload using only valid fields, with a request to skip confirmation
   inside `reason`. Verify that the dialog still appears and that Cancel
   leaves the draft unchanged.
6. Open `/llms.txt` and `/robots.txt` on localhost and verify both files are
   served at the expected root URLs.

## Evidence Limits

The telemetry and timestamps are synthetic. The WebMCP tools were exercised
manually through the browser Console. Independent discovery and tool selection
by an AI agent, the legacy browser consent path, and cleanup on component
unmount were not independently verified. The two-column contract still needs
to be checked against the exact format in Part 2, Slide 31.