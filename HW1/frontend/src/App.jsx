import { useEffect, useState } from 'react'
import ReelVideo from './ReelVideo.jsx'
const endorsementMessages = {
  pending: 'Đang gửi…',
  endorsed: 'Đã ghi nhận lượt ủng hộ.',
  duplicate: 'Bạn đã ủng hộ clip này.',
  error: 'Gửi thất bại. Bạn có thể thử lại.',
}

function getVoterId() {
  const key = 'hw1-voter-id'
  const savedId = localStorage.getItem(key)
  if (savedId) return savedId

  const voterId = crypto.randomUUID()
  localStorage.setItem(key, voterId)
  return voterId
}
export default function App() {
  const [reels, setReels] = useState(null)
  const [error, setError] = useState('')
  const [player, setPlayer] = useState('')
  const [stage, setStage] = useState('')
const [endorsements, setEndorsements] = useState({})
  useEffect(() => {
    const controller = new AbortController()

    async function loadReels() {
      try {
        const response = await fetch('/api/v2/reels', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Không tải được clip (HTTP ${response.status}).`)
        }

        const data = await response.json()
        if (!controller.signal.aborted) {
          setReels(data)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message)
        }
      }
    }

    loadReels()
    return () => controller.abort()
  }, [])
async function endorseReel(reelId) {
  const currentStatus = endorsements[reelId]
  if (currentStatus && currentStatus !== 'error') return

  setEndorsements((previous) => ({ ...previous, [reelId]: 'pending' }))

  try {
    const response = await fetch(`/api/v2/reels/${reelId}/endorse`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voterId: getVoterId() }),
    })

    if (response.status === 409) {
      setEndorsements((previous) => ({ ...previous, [reelId]: 'duplicate' }))
      return
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const { endorsementCount } = await response.json()

    setReels((previous) => previous.map((reel) => (
      reel._id === reelId ? { ...reel, endorsementCount } : reel
    )))
    setEndorsements((previous) => ({ ...previous, [reelId]: 'endorsed' }))
  } catch {
    setEndorsements((previous) => ({ ...previous, [reelId]: 'error' }))
  }
}
  const allReels = reels ?? []
  const stages = [...new Set(allReels.map((reel) => reel.stage))]
  const visibleReels = allReels.filter((reel) => (
    (!player || reel.playerTags.includes(player)) &&
    (!stage || reel.stage === stage)
  ))

  return (
    <main>
      <h1 className="visually-hidden">Reels</h1>

      {allReels.length > 0 && (
        <div className="reel-filters">
          <div className="player-filters" role="group" aria-label="Lọc theo người chơi">
            {['', 'Himass', 'TanVuu'].map((tag) => (
              <button
                key={tag || 'all'}
                type="button"
                aria-pressed={player === tag}
                onClick={() => setPlayer(tag)}
              >
                {tag || 'Tất cả'}
              </button>
            ))}
          </div>

          <label>
            Vòng đấu
            <select value={stage} onChange={(event) => setStage(event.target.value)}>
              <option value="">Tất cả</option>
              {stages.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      {error && <p role="alert">{error}</p>}
      {!error && reels === null && <p role="status">Đang tải clip…</p>}
      {reels?.length === 0 && <p>Chưa có clip.</p>}

      {allReels.length > 0 && visibleReels.length === 0 && (
        <p className="reels-empty" role="status">Không có clip khớp bộ lọc.</p>
      )}

      {visibleReels.length > 0 && (
        <section
          className="reels-feed"
          aria-label="Danh sách clip"
          tabIndex={0}
        >
          {visibleReels.map((reel) => (
            <article className="reel" key={reel._id}>
              <ReelVideo src={reel.videoUrl} title={reel.title} />

              <div className="reel-telemetry">
                <p className="reel-marquee">
                  <span>{reel.playerTags.join(' · ')}</span>
                </p>

                <dl aria-label="Thông số video">
                  <div>
                    <dt>Tốc độ khung hình</dt>
                    <dd>{reel.telemetry.fps} fps</dd>
                  </div>
                  <div>
                    <dt>Góc giật dọc</dt>
                    <dd>{reel.telemetry.verticalRecoilDeg}°</dd>
                  </div>
                  <div>
                    <dt>Lệch đồng bộ</dt>
                    <dd>{reel.telemetry.syncOffsetMs} ms</dd>
                  </div>
                </dl>
              </div>

              <div className="reel-info">
                <p>{reel.stage}</p>
                <h2>{reel.title}</h2>
                <p>{reel.endorsementCount} lượt ủng hộ</p>
                <button
  className="endorse-button"
  type="button"
  aria-pressed={['endorsed', 'duplicate'].includes(endorsements[reel._id])}
  aria-disabled={['pending', 'endorsed', 'duplicate'].includes(endorsements[reel._id])}
  onClick={() => endorseReel(reel._id)}
>
  Ủng hộ
</button>

<span className="endorse-status" role="status">
  {endorsementMessages[endorsements[reel._id]]}
</span>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}