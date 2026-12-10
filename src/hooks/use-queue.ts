import { useCallback, useEffect, useRef, useState } from 'react'
import { toMessage } from '../lib/errors'
import { leaveQueue, leaveQueueOnClose, pingQueue } from '../services/queue'

const PING_MS = 5_000
// Pemegang giliran yang diam selama ini dilepas, supaya tab yang lupa ditutup tidak menahan antrian.
const IDLE_MS = 3 * 60_000

export type QueueStatus = 'connecting' | 'waiting' | 'turn' | 'idle' | 'error'

function newSessionId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  // Cadangan untuk halaman non-HTTPS (mis. dev lewat IP jaringan lokal).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16)
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

export function useQueue() {
  const [sessionId] = useState(newSessionId)
  const [position, setPosition] = useState<number | null>(null)
  const [idle, setIdle] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const lastActive = useRef(Date.now())
  const hadTurn = useRef(false)

  const ping = useCallback(async () => {
    try {
      const pos = await pingQueue(sessionId)
      // Hitungan diam dimulai dari saat giliran tiba, bukan dari saat halaman dibuka.
      if (pos === 1 && !hadTurn.current) lastActive.current = Date.now()
      hadTurn.current = pos === 1
      setPosition(pos)
      setError(null)
    } catch (e) {
      setError(toMessage(e))
    }
  }, [sessionId])

  useEffect(() => {
    if (idle) return

    const tick = () => {
      if (hadTurn.current && Date.now() - lastActive.current > IDLE_MS) {
        hadTurn.current = false
        setPosition(null)
        setIdle(true)
        leaveQueue(sessionId).catch(() => {})
        return
      }
      ping()
    }
    const markActive = () => {
      lastActive.current = Date.now()
    }
    // Tab yang baru dibuka kembali (atau HP yang baru menyala) langsung memperbarui posisinya.
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    const onClose = () => leaveQueueOnClose(sessionId)

    tick()
    const timer = setInterval(tick, PING_MS)
    window.addEventListener('keydown', markActive)
    window.addEventListener('pointerdown', markActive)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('pagehide', onClose)

    return () => {
      clearInterval(timer)
      window.removeEventListener('keydown', markActive)
      window.removeEventListener('pointerdown', markActive)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('pagehide', onClose)
      leaveQueueOnClose(sessionId)
    }
  }, [idle, sessionId, ping])

  // Setelah selesai mengisi: keluar, lalu antri lagi dari belakang.
  const release = useCallback(async () => {
    hadTurn.current = false
    setPosition(null)
    await leaveQueue(sessionId).catch(() => {})
    await ping()
  }, [sessionId, ping])

  // Dipakai setelah giliran dilepas karena tidak aktif.
  const rejoin = useCallback(() => {
    lastActive.current = Date.now()
    hadTurn.current = false
    setIdle(false)
  }, [])

  let status: QueueStatus
  if (idle) status = 'idle'
  else if (position === null) status = error ? 'error' : 'connecting'
  else status = position === 1 ? 'turn' : 'waiting'

  return { status, position, error, release, rejoin }
}
