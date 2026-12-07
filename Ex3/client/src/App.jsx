import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth, signInWithGoogle } from './firebase'
import ChatRoom from './ChatRoom'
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
        await signInWithGoogle()
      }
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main>
      <h1>Chat realtime</h1>
      {user && <p>Xin chào, {user.displayName || user.email}</p>}
      <button onClick={handleAuth}>
        {user ? 'Đăng xuất' : 'Đăng nhập bằng Google'}
      </button>
{user && <ChatRoom roomId="general" user={user} />}      {error && <p role="alert">{error}</p>}
    </main>
  )
}