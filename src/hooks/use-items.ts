import { useCallback, useEffect, useState } from 'react'
import { addItems, deleteItem, fetchItems, resetItems, updateItem } from '../services/items'
import { toMessage } from '../lib/errors'
import type { Item } from '../types/item'

export function useItems() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setItems(await fetchItems())
      setError(null)
    } catch (e) {
      setError(toMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  // Jalankan aksi, lalu muat ulang data. Mengembalikan true bila berhasil.
  const run = useCallback(
    async (action: () => Promise<void>) => {
      try {
        await action()
        await refresh()
        return true
      } catch (e) {
        setError(toMessage(e))
        return false
      }
    },
    [refresh],
  )

  return {
    items,
    loading,
    error,
    add: (lines: string[]) => run(() => addItems(lines)),
    edit: (id: number, content: string) => run(() => updateItem(id, content)),
    remove: (id: number) => run(() => deleteItem(id)),
    reset: () => run(resetItems),
  }
}
