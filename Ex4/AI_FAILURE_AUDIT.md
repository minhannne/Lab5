# AI Failure Audit

Project — Lab 5 — Exercise 3.1 and Exercise 3.2

## Failure 1 — The slide used an older WebMCP registration API

### Detection

During implementation, a review of the slide against Chrome's WebMCP documentation found differences in the input schema, read-only annotation, and cleanup API.

### Cause

The slide used `parameters`, placed `readOnlyHint` at the top level, and called `unregisterTool()` directly. Current Chrome examples use `inputSchema`, put `readOnlyHint` inside `annotations`, and use an `AbortSignal` to unregister a tool.

### Fix

Updated the React hook to use `inputSchema` and `annotations.readOnlyHint`. The hook checks `document.modelContext` first and falls back to `navigator.modelContext`. It passes an `AbortSignal` to each registration and aborts it during cleanup. It calls the legacy `unregisterTool()` method only when available.

### Verification

The user called `searchEvidenceClips` through WebMCP in Chrome and confirmed that Himass returned the two expected clips. Tool removal after React component unmount was not tested separately.

### Lesson

Check the browser's current API documentation before copying an example from course slides. Test registration, execution, and cleanup separately.

## Failure 2 — The initial walkthrough omitted the Chrome testing flag

### Detection

The React page loaded, but the Console returned `undefined` when checking the type of `registerTool`.

### Cause

WebMCP was not available in the local Chrome tab before the testing flag was enabled. The initial walkthrough reached browser verification before explaining how to enable the API.

### Fix

Enabled the WebMCP testing flag at `chrome://flags/#enable-webmcp-testing`, relaunched Chrome, and reopened the Vite page on `localhost`.

### Verification

The user reported that the same Console check returned `function` after enabling the flag in Chrome 158.

### Lesson

Verify browser support and required settings before testing code that depends on an experimental browser API.

## Failure 3 — The send-tool test passed a missing tool to `executeTool()`

### Detection

Chrome DevTools reported `TypeError: Failed to execute 'executeTool' on 'ModelContext': parameter 1 is not of type 'Tool'.` Listing registered tools showed only `searchEvidenceClips`.

### Cause

`sendSupportMessage` was absent from the tool list, so `.find()` returned `undefined`. The first test snippet passed that value directly to `executeTool()`. A separate Console test registered `sendSupportMessage` successfully, which narrowed the investigation to the hook's registration flow.

### Fix

Updated the React hook to register each tool independently, give each tool its own `AbortController`, and log registration errors with the tool name. Updated the Console test to check that it found the tool before attempting to run it.

### Verification

After the hook change, the user confirmed that both tool names appeared in Chrome. The user also confirmed that clicking Cancel returned `sent: false` and produced no new `POST` request in the Network panel.

### Lesson

Check tool discovery before execution. When several tools register together, include the tool name in error messages so a failed registration can be traced directly.

## Other validation

- The user confirmed that the React interface displayed two evidence clips for Himass.
- The user confirmed that `/llms.txt` displayed the English tool schemas, rate limit, and agent security rules.
- The user confirmed that `npm run build` and `npm run lint` completed successfully.
- The support API is configured for local development through Vite and stores messages in memory.

## Evidence limits

Browser validation was performed on Chrome 158 with the WebMCP testing flag enabled. The user exercised the OK path, but the HTTP 201 status was not recorded explicitly in the walkthrough. The server rate limit and tool removal on React unmount were not tested separately. The slide's older registration code was reviewed against documentation and was not run unchanged.