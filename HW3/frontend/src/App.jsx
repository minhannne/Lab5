import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from './firebase'
import Chat from './Chat'

export default function App() {
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  async function handleAuth() {
    setError('')

    try {
      if (user) {
        await signOut(auth)
      } else {
        await signInWithPopup(auth, googleProvider)
      }
    } catch (err) {
      setError(err.code || err.message)
    }
  }

  return (
    <main>
      <h1>HW3 Chat</h1>
      {user && <p>Xin chào, {user.displayName || user.email}!</p>}

      <button type="button" onClick={handleAuth}>
        {user ? 'Đăng xuất' : 'Đăng nhập bằng Google'}
      </button>

      {error && <p role="alert">{error}</p>}
      {user && <Chat key={user.uid} user={user} />}
    </main>
  )
}