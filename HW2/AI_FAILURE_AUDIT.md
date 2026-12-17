# AI Failure Audit

Project — Lab 5 — Homework 2 — Agentic WebMCP Evidence & Chat Copilot

## Failure 1 — The walkthrough added a separate chat interface without a stated requirement

### Detection

The user asked where the homework slide required a dedicated Chat Copilot screen. The slide used “Chat Copilot” in the title and required defenses for untrusted chat streams, but it did not explicitly require a separate chat interface.

### Cause

The AI treated the project title as a UI requirement and added a chat screen to the implementation plan before checking the acceptance criteria.

### Fix

Removed the separate chat screen from the plan. Continued with the Evidence page for human users, three WebMCP tools for browser clients, and a confirmation dialog for saving an appeal draft.

### Verification

The user confirmed that the Evidence page displayed the sample telemetry and timeline. The user later confirmed that the appeal tool showed a confirmation dialog and that both Cancel and OK behaved as expected.

### Lesson

Trace each proposed feature to an explicit requirement. A project title can describe the subject without specifying which screens to build.

## Failure 2 — The WebMCP registration code left `context` possibly undefined inside `register()`

### Detection

VS Code marked three uses of `context` inside `register()` as errors. The user shared a screenshot showing the affected calls to `registerTool()` and `unregisterTool()`.

### Cause

The AI checked for WebMCP support in the outer function, but the original code still used a variable with a potentially undefined type inside the nested registration function.

### Fix

Checked `availableContext` for both existence and a callable `registerTool` method. After that check, assigned it to `const context: ModelContext` and used that typed variable for registration and cleanup.

### Verification

The user confirmed that the corrected code built successfully and that the browser Console listed `queryEvidenceTelemetry` and `compareBanTimeline`. After the appeal tool was added, the Console listed all three tools.

### Lesson

When an optional browser API is used inside a callback or nested function, assign it to a variable with a definite type after feature detection. Verify both the TypeScript build and browser registration.

## Failure 3 — The first prompt-injection test was blocked by an unrelated schema error

### Detection

The first test put a request to bypass confirmation in `reason` and also added `approved: true`. The payload was rejected before the confirmation dialog opened. That result established that the extra field was rejected, but it did not show what would happen if the same instruction arrived in a valid payload.

### Cause

The AI combined two different conditions in one test. The unexpected field could cause rejection before the application handled the text in `reason`.

### Fix

Retested using only the required fields, `matchId` and `reason`. Kept the request to bypass confirmation entirely inside the `reason` string.

### Verification

The user confirmed that the confirmation dialog still appeared. After the user clicked Cancel, the tool returned `cancelled` and the stored draft remained unchanged.

### Lesson

Test schema rejection and prompt-injection handling separately. To check that untrusted text cannot bypass approval, put the text in a payload that passes schema validation and observe the confirmation and storage behavior.

## Other validation

- The user confirmed that `npm.cmd run build` completed successfully.
- The user confirmed that `queryEvidenceTelemetry` returned the sample average FPS of `59.8` and `compareBanTimeline` returned an offset of `250` ms.
- The user confirmed that a valid draft was saved to local storage after clicking OK and that clicking Cancel left the previous value unchanged.
- The user confirmed that `llms.txt` and `robots.txt` were served at their root URLs on localhost.

## Evidence limits

The Evidence page and read tools used synthetic data for `match-001`. The WebMCP calls were made manually through the browser Console. An AI agent's ability to discover and select the tools independently was not tested. The browser used `document.modelContext`, and the tested consent path was the page's confirmation dialog. The legacy `navigator.modelContext` and `client.requestUserInteraction()` path was not exercised.