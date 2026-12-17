import { compareBanTimeline, queryEvidenceTelemetry } from './evidence'
import './App.css'
import { useEffect } from 'react'
import { registerEvidenceTools } from './webmcp'
function App() {
  useEffect(registerEvidenceTools, [])
  const match = { matchId: 'match-001' }
  const telemetry = queryEvidenceTelemetry(match)
  const timeline = compareBanTimeline(match)

  return (
    <main>
      <h1>Evidence & Chat Copilot</h1>
      <p>Mã trận {match.matchId}</p>

      <section>
        <h2>Telemetry</h2>
        <dl>
          <dt>FPS trung bình</dt>
          <dd>{telemetry.averageFps}</dd>
          <dt>FPS thấp nhất 1%</dt>
          <dd>{telemetry.onePercentLowFps}</dd>
          <dt>Độ giật dọc trung bình trong game</dt>
          <dd>{telemetry.averageVerticalRecoilPx} px</dd>
          <dt>Desync trung bình</dt>
          <dd>{telemetry.averageDesyncMs} ms</dd>
        </dl>
      </section>

      <section>
        <h2>Ban Timeline</h2>
        <p>Server ghi nhận ban lúc {timeline.serverBanAt}.</p>
        <p>Handcam {timeline.handcamFps} FPS ghi nhận sự kiện lúc {timeline.handcamEventAt}.</p>
        <p>Độ lệch giữa handcam và server là {timeline.offsetMs} ms.</p>
      </section>
    </main>
  )
}

export default App