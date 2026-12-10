import { useEffect, useRef, useState } from 'react'
import { useQueue } from '../../../hooks/use-queue'
import type { OptionsApi } from '../../../hooks/use-options'
import type { OrderInput } from '../../../types/item'
import { Card } from '../../ui/card'
import { OrderForm } from '../order-form'
import { QueueStatus } from '../queue-status'
import styles from './new-order.module.css'

type Props = {
  options: { printTypes: OptionsApi; designers: OptionsApi }
  onAdd: (order: OrderInput) => Promise<boolean>
}

// Form tambah pesanan. Form selalu bisa diisi. Yang menyimpan ke database hanya orang yang sedang
// mendapat giliran, jadi dua orang tidak menyimpan pada saat yang sama. Bila Simpan ditekan sebelum
// giliran tiba, isian ditahan di browser dan disimpan otomatis begitu giliran tiba.
export function NewOrder({ options, onAdd }: Props) {
  const queue = useQueue()
  const [pending, setPending] = useState<OrderInput | null>(null)
  // Mengganti key membuat form dimuat ulang dalam keadaan kosong.
  const [formKey, setFormKey] = useState(0)
  const submitting = useRef(false)

  const save = async (order: OrderInput) => {
    const ok = await onAdd(order)
    if (ok) {
      await queue.release()
      setFormKey((k) => k + 1)
    }
    return ok
  }

  const handleSubmit = async (order: OrderInput) => {
    if (queue.status === 'turn') return save(order)
    // Belum giliran: tahan isian. Bila giliran sempat dilepas karena tidak aktif, daftar antrian lagi.
    if (queue.status === 'idle') queue.rejoin()
    setPending(order)
    return false
  }

  // Giliran tiba saat ada isian yang ditahan: simpan otomatis. Bila gagal, form dibuka lagi
  // dengan isian utuh agar bisa dicoba ulang (pesan galatnya tampil di halaman).
  useEffect(() => {
    if (queue.status !== 'turn' || !pending || submitting.current) return
    submitting.current = true
    save(pending).finally(() => {
      setPending(null)
      submitting.current = false
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue.status, pending])

  return (
    <Card elevation="high" className={styles.card}>
      <h2 className={styles.title}>Tambah list</h2>
      <QueueStatus
        status={queue.status}
        position={queue.position}
        error={queue.error}
        pending={pending !== null}
        onRejoin={queue.rejoin}
        onCancelPending={() => setPending(null)}
      />
      <OrderForm
        key={formKey}
        options={options}
        disabled={pending !== null}
        submitLabel={queue.status === 'turn' ? 'Simpan ke daftar' : 'Simpan & tunggu giliran'}
        savingLabel={queue.status === 'turn' ? 'Menyimpan…' : 'Menahan…'}
        onSubmit={handleSubmit}
      />
    </Card>
  )
}
