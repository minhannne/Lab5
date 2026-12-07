import { useState } from 'react'
import { Search, Send, ShieldCheck } from 'lucide-react'
import { queryClips } from './data/evidenceClips.js'
import useEvidenceMcp from './hooks/useEvidenceMcp.js'
import { sendSupportMessage } from './tools/sendSupportMessage.js'
import styles from './App.module.css'

export default function App() {
  useEvidenceMcp()

  const [clips, setClips] = useState(null)
  const [sending, setSending] = useState(false)
  const [supportStatus, setSupportStatus] = useState('')

  function handleSearch(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setClips(queryClips(form.get('player')))
  }

  async function handleSend(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    setSending(true)
    setSupportStatus('')

    try {
      const result = await sendSupportMessage.execute({
        roomId: form.get('roomId'),
        message: form.get('message'),
      })
      setSupportStatus(result.sent ? 'Message sent.' : 'Message cancelled.')
    } catch {
      setSupportStatus('Could not send the message. Check your input and try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex items-center gap-3">
          <ShieldCheck className="shrink-0 text-cyan-400" aria-hidden="true" />
          <h1 className="text-2xl font-bold sm:text-3xl">Fair Play Appeal Portal</h1>
        </header>

        <div className="grid gap-5 md:grid-cols-2">
          <section className={styles.panel} aria-labelledby="evidence-heading">
            <h2 id="evidence-heading" className="mb-4 text-xl font-semibold">
              Evidence clips
            </h2>
            <form onSubmit={handleSearch} className="space-y-3">
              <div>
                <label htmlFor="player">Player name</label>
                <input
                  id="player"
                  name="player"
                  className={styles.field}
                  placeholder="Himass or TanVuu"
                  required
                />
              </div>
              <button type="submit" className={styles.button}>
                <Search size={16} aria-hidden="true" />
                Search
              </button>
            </form>

            <p className="mt-4 text-sm text-slate-300" role="status">
              {clips && `${clips.length} ${clips.length === 1 ? 'clip' : 'clips'} found.`}
            </p>
            {clips?.length > 0 && (
              <ul className="mt-2 divide-y divide-slate-700">
                {clips.map(({ id, player, type }) => (
                  <li key={id} className="flex justify-between gap-3 py-2">
                    <span>{type === 'fps' ? 'FPS telemetry' : 'Handcam footage'}</span>
                    <span className="text-sm text-slate-300">{player} · {id}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={styles.panel} aria-labelledby="support-heading">
            <h2 id="support-heading" className="mb-4 text-xl font-semibold">
              Support message
            </h2>
            <form onSubmit={handleSend} className="space-y-3">
              <div>
                <label htmlFor="roomId">Room ID</label>
                <input
                  id="roomId"
                  name="roomId"
                  className={styles.field}
                  defaultValue="demo"
                  pattern="[a-zA-Z0-9\x2d]{1,40}"
                  required
                />
              </div>
              <div>
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  className={styles.field}
                  rows={3}
                  maxLength={500}
                  required
                />
              </div>
              <button type="submit" className={styles.button} disabled={sending}>
                <Send size={16} aria-hidden="true" />
                {sending ? 'Sending…' : 'Review and send'}
              </button>
            </form>
            <p className="mt-4 text-sm text-slate-300" role="status">
              {supportStatus}
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}