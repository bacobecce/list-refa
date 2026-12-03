import { useCallback, useEffect, useState } from 'react'
import { toMessage } from '../lib/errors'
import { fetchTitle, saveTitle } from '../services/list-settings'

export function useListTitle() {
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchTitle().then(setTitle).catch((e) => setError(toMessage(e)))
  }, [])

  // Mengembalikan true bila judul berhasil disimpan.
  const save = useCallback(async (next: string) => {
    try {
      await saveTitle(next)
      setTitle(next)
      setError(null)
      return true
    } catch (e) {
      setError(toMessage(e))
      return false
    }
  }, [])

  return { title, error, save }
}
