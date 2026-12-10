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

// Form tambah pesanan. Hanya orang yang sedang mendapat giliran yang bisa mengisi,
// jadi dua orang tidak menyimpan pada saat yang sama.
export function NewOrder({ options, onAdd }: Props) {
  const queue = useQueue()

  const handleSubmit = async (order: OrderInput) => {
    const ok = await onAdd(order)
    if (ok) await queue.release()
    return ok
  }

  return (
    <Card elevation="high" className={styles.card}>
      <h2 className={styles.title}>Tambah list</h2>
      <QueueStatus status={queue.status} position={queue.position} error={queue.error} onRejoin={queue.rejoin} />
      <OrderForm options={options} disabled={queue.status !== 'turn'} resetOnSuccess onSubmit={handleSubmit} />
    </Card>
  )
}
