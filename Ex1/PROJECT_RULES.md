# Project Rules

Project — Lab 5 — Exercise 0.1 and Exercise 0.2

## Project Structure

- Use React with Vite in `Ex1`. Install dependencies with `npm.cmd install`.
  Start the app with `npm.cmd run dev` and open the local URL Vite prints.
- Wrap `<App />` with `<AppProvider>` in `src/main.jsx`.
- Keep `appReducer` and its initial state in `src/context/appReducer.js`.
  Define the two contexts in `src/context/appContexts.js` and combine
  their providers in `src/context/AppProvider.jsx`.
- Keep the sample clip records in `src/data/sampleClips.js`, the clip grid
  and pagination controls in `src/components/EvidenceGrid.jsx`, and
  the shared styles in `src/index.css`.

## Theme and Tab State

- Initialize the app with `theme: 'dark'` and `activeTab: 'reels'`.
- Keep `appReducer` pure. Handle `TOGGLE_THEME` and `SET_ACTIVE_TAB`
  by returning the next state. Return the current state for unknown actions.
- Provide state through `AppStateContext` and dispatch through
  `AppDispatchContext`. Subscribe only to the context a component needs.
- Synchronize `document.documentElement.dataset.theme` with `state.theme`
  in `AppProvider`. Keep DOM updates out of the reducer.
- Use `className` for CSS classes in JSX.

## Evidence Pagination

- Initialize clips with `useState([])` and the page with `useState(1)`.
  Load the eight sample records using the `Nạp clip mẫu` button in Evidence.
- Show six clips per page by default. Calculate `totalPages` and
  `visibleItems` during render from `clips`, `page`, and `pageSize`.
  Keep the calculated values out of state and pagination effects.
- Use `clip._id` as the React key for each card. Disable Previous on
  the first page and Next on the last page.

## Responsive Layout

- Use `min-height: 100dvh` for the page and a fluid app width.
- Set `container-type: inline-size` on `.evidence-container`. Display
  one column by default, two at `32rem`, and three at `54rem` using
  `@container` queries. Use `cqi` for responsive card padding.
- Keep button touch targets at least 44 by 44 CSS pixels.

## Verification

- Confirm that the app starts in dark mode on Reels. Toggle the theme
  twice and check that the status label and page colors agree.
- Open Evidence and load the sample clips. Confirm that page 1 shows
  six clips, page 2 shows two, and the navigation buttons are disabled
  at the correct boundaries.
- Resize the browser and confirm that the grid adjusts from three
  columns to two and then one.
- Run `npm.cmd run lint` and `npm.cmd run build` from `Ex1`.
- Record the findings, fixes, and verification results in
  `AI_FAILURE_AUDIT.md`.