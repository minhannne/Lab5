import { useEffect, useRef, useState } from 'react'

export default function SwipeDeck() {
  const [history, setHistory] = useState([])
  const [profiles, setProfiles] = useState(null)
  const [loadError, setLoadError] = useState('')
  const dragStart = useRef(null)
  const swipePending = useRef(false)
const [saveError, setSaveError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadProfiles() {
      try {
        const response = await fetch('/api/profiles', {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        const data = await response.json()
        if (!controller.signal.aborted) setProfiles(data)
      } catch {
        if (!controller.signal.aborted) {
          setLoadError('Không tải được hồ sơ. Kiểm tra backend rồi tải lại trang.')
        }
      }
    }

    loadProfiles()
    return () => controller.abort()
  }, [])

  const currentProfile = profiles?.[history.length]
  const score = history.reduce((total, action) => {
    return total + (action.type === 'LIKE' ? 10 : -5)
  }, 0)

 async function swipe(type) {
  if (!currentProfile || swipePending.current) return

  swipePending.current = true
  setSaveError('')

  try {
    const response = await fetch('/api/swipe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profileId: currentProfile._id,
        type,
      }),
    })

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    setHistory((previous) => [...previous, { profile: currentProfile, type }])
  } catch {
    setSaveError('Không lưu được lượt swipe. Bạn thử lại nhé.')
  } finally {
    swipePending.current = false
  }
}

function undoLastSwipe() {
  if (swipePending.current) return

  setSaveError('')
  setHistory((previous) => previous.slice(0, -1))
}
function handleKeyDown(event) {
  const swipeTypes = {
    ArrowLeft: 'PASS',
    ArrowRight: 'LIKE',
    ArrowUp: 'UP',
  }
  const type = swipeTypes[event.key]

  if (!type && event.key !== 'Backspace') return

  event.preventDefault()
  if (event.repeat) return

  if (event.key === 'Backspace') {
    undoLastSwipe()
    return
  }

  swipe(type)
}
function handlePointerDown(event) {
  if (!event.isPrimary || event.button !== 0 || dragStart.current) return

  event.currentTarget.setPointerCapture(event.pointerId)
  dragStart.current = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
  }
}

function handlePointerUp(event) {
  const start = dragStart.current
  if (!start || start.pointerId !== event.pointerId) return

  dragStart.current = null

  const dx = event.clientX - start.x
  const dy = event.clientY - start.y

  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx > 50) swipe('LIKE')
    if (dx < -50) swipe('PASS')
  } else if (dy < -50) {
    swipe('UP')
  }
}

function clearDrag(event) {
  if (dragStart.current?.pointerId === event.pointerId) {
    dragStart.current = null
  }
}
  return (
    <section tabIndex={0} onKeyDown={handleKeyDown}>
      <h1>Hẹn hò nhưng không yêu</h1>
      <p>Điểm: {score}</p>
      {saveError && <p role="alert">{saveError}</p>}
<div
  onPointerDown={handlePointerDown}
  onPointerUp={handlePointerUp}
  onPointerCancel={clearDrag}
  onLostPointerCapture={clearDrag}
  style={{
    border: '1px solid',
    borderRadius: '12px',
    padding: '32px',
    touchAction: 'none',
    userSelect: 'none',
  }}
>
 <h2>
  {loadError || (profiles === null
    ? 'Đang tải hồ sơ…'
    : currentProfile?.name ?? 'Đã hết hồ sơ')}
</h2>
</div>
      <button onClick={() => swipe('PASS')} disabled={!currentProfile}>
        Pass
      </button>
      <button onClick={() => swipe('LIKE')} disabled={!currentProfile}>
        Like
      </button>
      <button onClick={undoLastSwipe} disabled={history.length === 0}>
        Undo
      </button>
    </section>
  )
}