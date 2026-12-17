
export const evidence = {
  matchId: 'match-001',
  telemetry: {
    averageFps: 59.8,
    onePercentLowFps: 55.2,
    averageVerticalRecoilPx: 14.3,
    averageDesyncMs: 42,
  },
  timeline: {
    serverBanAt: '2026-04-10T14:05:12.400Z',
    handcamEventAt: '2026-04-10T14:05:12.650Z',
    handcamFps: 60,
  },
} as const
export function queryEvidenceTelemetry({ matchId }: { matchId: string }) {
  if (matchId !== evidence.matchId) {
    throw new Error('Không tìm thấy dữ liệu cho trận này.')
  }

  return { matchId, ...evidence.telemetry }
}

export function compareBanTimeline({ matchId }: { matchId: string }) {
  if (matchId !== evidence.matchId) {
    throw new Error('Không tìm thấy dữ liệu cho trận này.')
  }

  const { serverBanAt, handcamEventAt, handcamFps } = evidence.timeline
  const offsetMs = Date.parse(handcamEventAt) - Date.parse(serverBanAt)

  return { matchId, serverBanAt, handcamEventAt, handcamFps, offsetMs }
}