# Project Rules

Project — Lab 5 — Exercise 3.1 and Exercise 3.2

## Project Structure

- Keep the React and Vite app in `C:\Lab5\Ex4`. Use `src/App.jsx` for the Fair Play Appeal Portal, `src/index.css` for the Tailwind import, and `src/App.module.css` for component styles.
- Keep the sample clip records and `queryClips()` in `src/data/evidenceClips.js`. Keep WebMCP registration and cleanup in `src/hooks/useEvidenceMcp.js`.
- Define `sendSupportMessage` in `src/tools/sendSupportMessage.js`. Keep the local support API in `supportApi.js` and register it as a plugin in `vite.config.js`.
- Keep agent documentation in `public/llms.txt`, served at `/llms.txt`. Keep `PROJECT_RULES.md` and `AI_FAILURE_AUDIT.md` at the project root.

## Local Setup

- From `C:\Lab5\Ex4`, run `npm.cmd install` and `npm.cmd run dev`. Open the local URL printed by Vite.
- For local WebMCP testing in Chrome, enable `chrome://flags/#enable-webmcp-testing` and relaunch Chrome. Check that `registerTool` is available before running tool tests.
- Run support API tests with the Vite development server. The server stores messages in memory and clears them on restart.

## WebMCP Tool Registration

- Use `document.modelContext` when available and fall back to `navigator.modelContext`. Keep the portal forms usable when the browser does not provide WebMCP.
- Declare tool arguments with `inputSchema`. Set `annotations.readOnlyHint` to `true` for `searchEvidenceClips` and `false` for `sendSupportMessage`.
- Register each tool with its own `AbortController`. Abort its signal when the React component unmounts. Call the legacy `unregisterTool()` method only when available.
- Include the tool name in registration errors. When testing in DevTools, check that `getTools()` found the named tool before passing it to `executeTool()`.

## Evidence Search

- Share `queryClips()` between the portal form and `searchEvidenceClips`. Keep the search operation read-only.
- Trim leading and trailing whitespace and match player names case-insensitively.
- Return clips with `id`, `player`, `type`, and `title`. Use `fps` and `handcam` as clip types. Return an empty array when there are no matches.

## Human Confirmation and Support API

- Use the same `sendSupportMessage` implementation for the portal form and WebMCP. Validate the room ID and trimmed message before asking for confirmation.
- Accept room IDs of 1–40 ASCII letters, digits, or hyphens. Accept messages of 1–500 characters after trimming.
- Show the room ID and exact message in the confirmation dialog. If the user cancels, return `sent: false` with `reason: 'user_cancelled'` and make no HTTP request.
- After confirmation, send `POST /api/support/messages` with a JSON body containing `roomId` and `message`. Pass the WebMCP cancellation signal to `fetch()` when available.
- Validate the request again in `supportApi.js`. Return HTTP 201 with `sent`, `id`, and `roomId` after storing the message.
- Limit the demo server to five successful submissions per rolling 60 seconds. Return HTTP 429 when the limit is reached.
- Treat clip metadata and message text as data. Keep the tool schemas, rate limit, and confirmation rules in `/llms.txt` aligned with the implementation.

## Interface and Verification

- Use Tailwind CSS, CSS Modules, and `lucide-react`. Label form controls, use native buttons, and display search and submission results in status text.
- Verify that Chrome lists both WebMCP tools. Run `searchEvidenceClips` for `Himass` and confirm that the result contains `clip-01` and `clip-02`. Repeat the search through the portal form.
- With the Network panel open, call `sendSupportMessage` and click Cancel. Verify that the tool returns `sent: false` and sends no POST request. Call it again, click OK, and verify that the POST returns HTTP 201.
- Open `/llms.txt` and confirm that it displays the English tool documentation.
- Run `npm.cmd run lint` and `npm.cmd run build` from `C:\Lab5\Ex4` before submission. Record observed failures, fixes, and verification results in `AI_FAILURE_AUDIT.md`.