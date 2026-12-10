import { useCallback, useEffect, useState } from 'react'
import { toMessage } from '../lib/errors'
import { leaveQueueOnClose, pingQueue } from '../services/queue'

const PING_MS = 5_000

function newSessionId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  // Cadangan untuk halaman non-HTTPS (mis. dev lewat IP jaringan lokal).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16)
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

// Nomor antrian tiap tab/orang. Form tidak dikunci; nomor ini hanya menentukan urutan
// bila beberapa orang menyimpan pada saat yang sama.
export function useQueue() {
  const [sessionId] = useState(newSessionId)
  const [ticket, setTicket] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const ping = useCallback(async () => {
    try {
      setTicket(await pingQueue(sessionId))
      setError(null)
    } catch (e) {
      setError(toMessage(e))
    }
  }, [sessionId])

  useEffect(() => {
    ping()
    const timer = setInterval(ping, PING_MS)
    // Tab yang baru dibuka kembali (atau HP yang baru menyala) langsung memperpanjang nomornya.
    const onVisible = () => {
      if (document.visibilityState === 'visible') ping()
    }
    const onClose = () => leaveQueueOnClose(sessionId)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('pagehide', onClose)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('pagehide', onClose)
      leaveQueueOnClose(sessionId)
    }
  }, [sessionId, ping])

  // Dipanggil setelah menyimpan: nomor lama sudah terpakai, ambil nomor baru.
  return { sessionId, ticket, error, renew: ping }
}
