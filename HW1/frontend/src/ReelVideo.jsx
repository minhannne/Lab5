import { useEffect, useRef } from 'react'

export default function ReelVideo({ src, title }) {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    const visibleThreshold = 0.6

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= visibleThreshold) {
          video.play().catch(() => {
            // Nếu tự phát thất bại, người xem vẫn có thể bấm Play.
          })
        } else {
          video.pause()
        }
      },
      { threshold: visibleThreshold },
    )

    observer.observe(video)

    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [src])

  return (
    <video
      ref={videoRef}
      className="reel-video"
      src={src}
      aria-label={title}
      preload="metadata"
      muted
      playsInline
      loop
      controls
    />
  )
}