# AI Failure Audit

Project — Lab 5 — Exercise 0.1 and Exercise 0.2

## Failure 1 — Updating the DOM inside the reducer broke reducer purity

### Detection

The Exercise 0.1 slide identified reducer side effects as a bug in the legacy implementation.

### Cause

Writing to `document.documentElement.dataset.theme` inside a reducer changes the DOM during state calculation.

### Fix

Kept `appReducer` limited to returning the next state. Moved the DOM update into a `useEffect` in `AppProvider` that runs when `state.theme` changes.

### Verification

Code review confirmed that `appReducer.js` contains no DOM writes and that `AppProvider.jsx` sets `data-theme`. The user confirmed that the browser console returned `'dark'` after mounting the provider.

### Lesson

Keep reducers focused on calculating state. Synchronize the DOM from the resulting state in the component that owns the effect.

## Failure 2 — The theme toggle could apply the opposite theme

### Detection

The Exercise 0.1 slide listed an inverted `dataset.theme` toggle as a legacy bug.

### Cause

An inverted theme assignment can make the value on `<html>` differ from the theme stored in React state.

### Fix

Made `TOGGLE_THEME` calculate the next theme in `appReducer`. In `AppProvider`, assigned `state.theme` directly to `document.documentElement.dataset.theme`. The CSS uses that attribute to apply the light theme.

### Verification

The user confirmed that the theme label updated when toggled and that both the page background and text changed color after the theme styles were added.

### Lesson

Calculate the next theme in one place. Check that the displayed label and the page colors agree after each toggle.

## Failure 3 — JSX used `class` where React expects `className`

### Detection

The Exercise 0.1 slide identified `class=` as a typo in the legacy JSX.

### Cause

The legacy example used the HTML attribute name `class` in JSX. React uses `className` for CSS classes in JSX.

### Fix

Used `className` for styled JSX elements, including the app wrapper, controls, and evidence grid.

### Verification

Code review confirmed `className` on these elements. ESLint completed without errors when the project was reviewed after Step 11.

### Lesson

Check that JSX class attributes use `className` and that their values match the CSS selectors.

## Other validation

- The user confirmed that the Reels and Evidence buttons updated the active tab.
- The user confirmed that clip names appeared after opening Evidence and loading the sample data.
- Code review confirmed that `EvidenceGrid` calculates `totalPages` and `visibleItems` during render, uses `clip._id` as the React key, and has no pagination effect.
- The user confirmed that the grid changed its column count when the browser window became narrower.

## Evidence limits

The three findings came from the legacy issues listed on the Exercise 0.1 slide. Verification covered the corrected implementation through code review, ESLint, and browser checks reported by the user. The legacy failures were not reproduced in the browser. A production build was not verified.