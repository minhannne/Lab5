import { useEffect, useState } from 'react'

export default function useAppealSlaTimer(user) {
  const [remainingSeconds, setRemainingSeconds] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let clock = null
    let request

    function updateCountdown() {
      if (!clock) return

      const elapsedMs = performance.now() - clock.receivedAt
      const remainingMs = clock.remainingMs - elapsedMs
      setRemainingSeconds(Math.max(0, Math.ceil(remainingMs / 1000)))
    }

    async function syncWithServer() {
      request?.abort()
      const controller = new AbortController()
      request = controller
      const sentAt = performance.now()

      try {
        const response = await fetch(
          `/api/dossiers/${user.toLowerCase()}/sla`,
          { signal: controller.signal },
        )
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        const { deadlineAt, serverNow } = await response.json()
        if (controller.signal.aborted) return

        const receivedAt = performance.now()
        const estimatedTravelMs = (receivedAt - sentAt) / 2
        clock = {
          receivedAt,
          remainingMs: deadlineAt - serverNow - estimatedTravelMs,
        }

        setError('')
        updateCountdown()
      } catch {
        if (!controller.signal.aborted) {
          setError('Không đồng bộ được thời hạn SLA.')
        }
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState !== 'visible') return

      updateCountdown()
      syncWithServer()
    }

    syncWithServer()
    const intervalId = window.setInterval(updateCountdown, 250)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      request?.abort()
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [user])

  return { remainingSeconds, error }
}