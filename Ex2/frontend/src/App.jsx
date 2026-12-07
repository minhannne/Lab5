import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import FairPlayAppealPortal from './FairPlayAppealPortal.jsx'
import ReelCard from './components/ReelCard.jsx'

function ReelsPage() {
  const [reels, setReels] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadReels() {
      try {
        const response = await fetch('/api/v2/reels', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        setReels(await response.json())
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(`Không tải được danh sách reel (${error.message}).`)
        }
      }
    }

    loadReels()
    return () => controller.abort()
  }, [])

  if (error) return <p role="alert">{error}</p>
  if (reels === null) return <p role="status">Đang tải reel…</p>
  if (reels.length === 0) return <p>Chưa có reel.</p>

  return (
    <main className="reels-feed" aria-label="Reels">
      {reels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} />
      ))}
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/reels" element={<ReelsPage />} />
        <Route path="/*" element={<FairPlayAppealPortal />} />
      </Routes>
    </BrowserRouter>
  )
}