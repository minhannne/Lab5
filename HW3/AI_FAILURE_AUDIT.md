# AI Failure Audit

Project — Lab 5 — Homework 3 — Multi-Room Real-Time Chat & Production Deploy

## Failure 1 — The Firebase walkthrough skipped the Add app button

### Detection

The walkthrough told the user to click the Web `</>` icon from Project Overview. The user's screenshot showed a `+ Add app` button below the project name, and the user asked where to click.

### Cause

The AI assumed the platform icons were already visible on the overview page. It skipped the action that opens the platform picker in the user's console.

### Fix

Directed the user to click `+ Add app`, select Web `</>`, enter `hw3-frontend`, and click `Register app`.

### Verification

The user showed the Web registration form with `hw3-frontend` filled in, then confirmed reaching the Firebase SDK configuration screen. The user later confirmed that Google sign-in and sign-out worked in the local React app.

### Lesson

Use the controls visible on the user's screen when giving console instructions. For a multi-screen setup, identify both the button that opens the picker and the option to select inside it.

## Failure 2 — The Atlas walkthrough put New Project in the wrong menu

### Detection

The AI told the user to pick `+ New Project` from the `Project 0` dropdown. The user opened the dropdown and shared a screenshot showing a project search field, `Project 0`, and `View all Projects`.

### Cause

The AI assumed the project switcher exposed the create action directly. In the user's console, the switcher led to a separate project list.

### Fix

Directed the user to select `View all Projects`, then use `New Project` on the list page to create `Lab5 HW3`. The user then created the `hw3-chat` cluster in that project.

### Verification

The user confirmed reaching the project creation form. A later screenshot showed the `Lab5 HW3` overview with `hw3-chat` marked `ACTIVE` and its tier marked `FREE`.

### Lesson

When a menu differs from the instructions, identify the visible route to the same action and verify the result on the destination page.

## Failure 3 — The MongoDB URI instructions covered the password placeholder only

### Detection

The connection test returned `MongoServerError: bad auth : authentication failed`. The user's Atlas Drivers screenshot showed two placeholders in the generated URI template, `<db_username>` and `<db_password>`. The earlier copy-and-paste instructions explicitly covered replacing the password placeholder and omitted the username placeholder.

### Cause

The AI assumed the generated URI already included the database username. Atlas displayed a generic template for the user's `hw3-chat` cluster.

### Fix

Instructed the user to replace both placeholders, including the angle brackets, with the username and password of the same Atlas database user. The revised instructions also covered percent-encoding reserved characters in the credentials where needed. The complete URI was entered in `backend/.env`.

### Verification

After following the revised instructions and rerunning the MongoDB ping, the user reported `MongoDB OK`. The evidence establishes that authentication succeeded after the correction. The original secret-bearing URI was kept local, so the exact value rejected by Atlas is unknown.

### Lesson

Check each placeholder in a generated configuration template. Verify credential changes with a connection test and keep the secret values out of the audit.

## Other validation

- Google sign-in displayed the authenticated user's greeting in React. Sign-out restored the Google sign-in button.
- `/api/me` returned `401` both without a token and with an invalid Bearer token. The user confirmed the valid-token test returned `200` from React.
- The user confirmed that each chat room retained its own test message after a page reload.
- The user confirmed that the backend logged a Pusher publish for each room's private channel and that a second browser tab received a new message in real time.
- The user confirmed that the room drawer appeared at a narrow width. The stylesheet sets a minimum width and height of `44px` for controls. The bubble foreground `#17233a` and background `#e8f0ff` yield a contrast ratio of approximately `13.71:1`.

## Evidence limits

The checks above were performed locally. The user reported completing the WebSocket exercise and the Lighthouse check. The exact message count, socket count, and Lighthouse Accessibility score were not supplied in the conversation. The deployed URL, live verification, and comparison against the Code Contract in Part 2, Slide 32 are pending at the time of this audit.