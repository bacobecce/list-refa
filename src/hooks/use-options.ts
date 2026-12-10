import { useCallback, useEffect, useState } from 'react'
import { addOption, deleteOption, fetchOptions, updateOption } from '../services/options'
import { toMessage } from '../lib/errors'
import type { Option, OptionKind } from '../types/item'

export function useOptions(kind: OptionKind) {
  const [options, setOptions] = useState<Option[]>([])
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setOptions(await fetchOptions(kind))
      setError(null)
    } catch (e) {
      setError(toMessage(e))
    }
  }, [kind])

  useEffect(() => {
    refresh()
  }, [refresh])

  // Jalankan aksi, lalu muat ulang daftar. Mengembalikan true bila berhasil.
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
    options,
    error,
    add: (name: string, price?: number) => run(() => addOption(kind, name, price)),
    edit: (id: number, oldName: string, name: string, price?: number) =>
      run(() => updateOption(kind, id, oldName, name, price)),
    remove: (id: number) => run(() => deleteOption(kind, id)),
  }
}

export type OptionsApi = ReturnType<typeof useOptions>
