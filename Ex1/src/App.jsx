import { useContext, useState } from 'react';
import { AppDispatchContext, AppStateContext } from './context/appContexts';
import { EvidenceGrid } from './components/EvidenceGrid';
import { sampleClips } from './data/sampleClips';
function AppControls() {
  const dispatch = useContext(AppDispatchContext);

  return (
    <div className="app-controls">
      <button type="button" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
        Đổi theme
      </button>

      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', tab: 'reels' })}
      >
        Reels
      </button>

      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', tab: 'evidence' })}
      >
        Evidence
      </button>
    </div>
  );
}

function AppStatus() {
  const { theme, activeTab } = useContext(AppStateContext);

  return (
    <p>
      Theme: <strong>{theme}</strong> · Tab: <strong>{activeTab}</strong>
    </p>
  );
}
function AppContent() {
  const { activeTab } = useContext(AppStateContext);
  const [clips, setClips] = useState([]);
  const [page, setPage] = useState(1);

  if (activeTab !== 'evidence') {
    return null;
  }

  return (
    <section>
      <h2>Evidence</h2>

      {clips.length === 0 && (
        <button type="button" onClick={() => setClips(sampleClips)}>
          Nạp clip mẫu
        </button>
      )}

      <EvidenceGrid clips={clips} page={page} onPageChange={setPage} />
    </section>
  );
}
export default function App() {
  return (
    <main className="app">
      <h1>Lab 5 — Bài 1</h1>
      <AppControls />
      <AppStatus />
      <AppContent />
    </main>
  );
}