import { useEffect, useRef, useState } from 'react'

export default function ReelCard({ reel }) {
  const cardRef = useRef(null)
  const videoRef = useRef(null)
  const [endorsements, setEndorsements] = useState(reel.endorsements ?? 0)
  const [isEndorsing, setIsEndorsing] = useState(false)
  const [endorseError, setEndorseError] = useState('')

  useEffect(() => {
    const card = cardRef.current
    const video = videoRef.current

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.75) {
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { threshold: 0.75 },
    )

    observer.observe(card)

    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [])

  async function handleEndorse() {
    setIsEndorsing(true)
    setEndorseError('')

    try {
      const response = await fetch(`/api/v2/reels/${reel._id}/endorse`, {
        method: 'PATCH',
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const updatedReel = await response.json()
      setEndorsements(updatedReel.endorsements)
    } catch (error) {
      setEndorseError(`Chưa cập nhật được lượt ủng hộ (${error.message}).`)
    } finally {
      setIsEndorsing(false)
    }
  }

  return (
    <article ref={cardRef} className="reel-card" aria-label={reel.title}>
      <video
        ref={videoRef}
        className="reel-card__video"
        src={reel.videoUrl}
        muted
        loop
        playsInline
        preload="metadata"
      />

      <div className="reel-card__info">
        <h2>{reel.title}</h2>

        <p className="reel-marquee">
          <span>Video mẫu · Lab 5 Reels</span>
        </p>

        <button type="button" onClick={handleEndorse} disabled={isEndorsing}>
          {isEndorsing ? 'Đang gửi…' : `Ủng hộ (${endorsements})`}
        </button>

        {endorseError && <p role="alert">{endorseError}</p>}
      </div>
    </article>
  )
}