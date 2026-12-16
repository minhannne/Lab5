# AI Failure Audit

Project — Lab 5 — Homework 1 — #JusticeForHimassTanVuu Telemetry Reels Platform

## Failure 1 — The walkthrough assumed HW1 contained existing project files

### Detection

The user clarified that they had just created `C:\Lab5\HW1`. Running `Get-ChildItem -Name` in that directory returned no entries.

### Cause

The AI interpreted the user's reference to an existing repository as evidence that the `HW1` folder already contained application files. It asked the user to look for an existing `package.json` and backend layout.

### Fix

Restarted the walkthrough from the confirmed folder state. The user created `backend`, initialized its `package.json`, and installed Express 5 and Mongoose 8.

### Verification

The user confirmed that both packages were installed and that `GET /api/health` returned `{"status":"ok"}`.

### Lesson

Distinguish the Git repository from the application folder inside it. Confirm the folder state before giving instructions that depend on existing files.

## Failure 2 — The API test instructions omitted the working directory

### Detection

While testing `PATCH /api/v2/reels/:id/endorse`, the user asked which PowerShell tab and directory to use for the request script.

### Cause

The AI said to use a separate PowerShell tab but omitted the exact path. The walkthrough already used different tabs for MongoDB, Express, and testing. The HTTP request itself can run from any directory because it uses an absolute URL, but the missing instruction made the workflow unclear.

### Fix

Specified `C:\Lab5\HW1\backend` as the working directory for the test tab. Added `Set-Location C:\Lab5\HW1\backend` before the test and told the user to leave the MongoDB and Express tabs running.

### Verification

The user confirmed that the request for a missing reel returned HTTP `404`. After a demo reel was added, the user confirmed that two requests with the same voter ID returned `200` and `409`, with the counter increasing by exactly one.

### Lesson

For each command, identify the terminal, the working directory, and any processes that need to stay running.

## Failure 3 — The multiline download command was split in PowerShell

### Detection

PowerShell displayed `Supply values for the following parameters: Uri:` instead of downloading `demo-reel.mp4`. The user's screenshot showed that PowerShell had received the first part of the command without the URL.

### Cause

The AI formatted the command across several lines using PowerShell backticks. When the command was entered in pieces, `Invoke-WebRequest` ran without its required `-Uri` argument.

### Fix

Instructed the user to cancel the prompt with `Ctrl+C` and rerun `Invoke-WebRequest` as a single line from `C:\Lab5\HW1\frontend`. The corrected command saved the file to `.\public\demo-reel.mp4`. The walkthrough then checked the file name and length with `Get-Item`.

### Verification

The user confirmed that the file check succeeded and continued to the video and telemetry steps. The user later confirmed that the feed displayed two demo reels and could scroll between them.

### Lesson

Use a single-line PowerShell command when it is short enough to copy safely. Include a file check so the user can verify the download before changing application code.

## Other validation

- The user confirmed that the React page displayed reels from the Express API.
- The user verified filtering by player and saw the expected empty state when a filter had no match.
- The user verified that the endorsement button increased the count once and reported a duplicate after a page reload.
- The user confirmed that `npm run lint` and `npm run build` completed successfully.

## Evidence limits

The browser walkthrough used two demo records that share one test video. The demo recoil angle and sync offset were sample values. Telemetry for the tournament footage was not verified. The walkthrough did not record the exact `video.paused` values for both reels, and the full WCAG 2.2 AA review was still in progress.