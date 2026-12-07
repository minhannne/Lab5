import { useMemo } from 'react'
import { Link, Route, Routes } from 'react-router'
import SwipeDeck from './SwipeDeck.jsx'
import useAppealSlaTimer from './useAppealSlaTimer.js'
const dossiers = {
  Himass: [
    { category: 'A', actions: 3, cases: 10, referenceActions: 2, referenceCases: 10 },
    { category: 'B', actions: 1, cases: 5, referenceActions: 3, referenceCases: 10 },
  ],
  TanVuu: [
    { category: 'A', actions: 1, cases: 10, referenceActions: 2, referenceCases: 10 },
    { category: 'B', actions: 2, cases: 5, referenceActions: 3, referenceCases: 10 },
  ],
}

function computeMatrix(dossierData) {
  return dossierData.map((row) => {
    const rate = (100 * row.actions) / row.cases
    const referenceRate = (100 * row.referenceActions) / row.referenceCases

    return {
      category: row.category,
      rate,
      referenceRate,
      gap: rate - referenceRate,
    }
  })
}
function AppealCountdown({ user }) {
  const { remainingSeconds, error } = useAppealSlaTimer(user)

  if (remainingSeconds === null) {
    return <p role="status">{error || 'Đang đồng bộ thời hạn SLA…'}</p>
  }

  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = String(remainingSeconds % 60).padStart(2, '0')

  return (
    <>
      <p>SLA còn lại: {remainingSeconds === 0 ? 'Đã hết hạn' : `${minutes}:${seconds}`}</p>
      {error && <p role="status">{error}</p>}
    </>
  )
}
function DossierView({ user }) {
  const dossierData = dossiers[user]
  const matrix = useMemo(() => computeMatrix(dossierData), [dossierData])

  return (
    <main>
      <h1>Hồ sơ {user}</h1>
      <AppealCountdown key={user} user={user} />
      <table>
        <caption>Chênh lệch tỷ lệ xử lý theo hạng mục</caption>
        <thead>
          <tr>
            <th scope="col">Hạng mục</th>
            <th scope="col">Tỷ lệ nhóm hồ sơ</th>
            <th scope="col">Tỷ lệ nhóm đối chiếu</th>
            <th scope="col">Chênh lệch (điểm phần trăm)</th>
          </tr>
        </thead>
        <tbody>
          {matrix.map(({ category, rate, referenceRate, gap }) => (
            <tr key={category}>
              <th scope="row">{category}</th>
              <td>{rate.toFixed(1)}%</td>
              <td>{referenceRate.toFixed(1)}%</td>
              <td>{gap > 0 ? '+' : ''}{gap.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}

export default function FairPlayAppealPortal() {
  return (
    <>
      <nav aria-label="Điều hướng chính">
        <Link to="/">SwipeDeck</Link>{' | '}
        <Link to="/dossier/himass">Himass</Link>{' | '}
        <Link to="/dossier/tanvuu">TanVuu</Link>
      </nav>

      <Routes>
        <Route path="/" element={<SwipeDeck />} />
        <Route path="/dossier/himass" element={<DossierView user="Himass" />} />
        <Route path="/dossier/tanvuu" element={<DossierView user="TanVuu" />} />
      </Routes>
    </>
  )
}