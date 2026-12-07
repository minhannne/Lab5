const evidenceClips = [
  { id: 'clip-01', player: 'Himass', type: 'fps', title: 'Biểu đồ FPS — Ván 1' },
  { id: 'clip-02', player: 'Himass', type: 'handcam', title: 'Handcam — Ván 1' },
  { id: 'clip-03', player: 'TanVuu', type: 'fps', title: 'Biểu đồ FPS — Ván 2' },
]

export function queryClips(player) {
  if (typeof player !== 'string') return []

  const name = player.trim().toLowerCase()
  if (!name) return []

  return evidenceClips.filter((clip) => clip.player.toLowerCase() === name)
}