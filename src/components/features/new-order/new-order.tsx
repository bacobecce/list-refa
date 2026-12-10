import { useQueue } from '../../../hooks/use-queue'
import type { OptionsApi } from '../../../hooks/use-options'
import type { OrderInput } from '../../../types/item'
import { Card } from '../../ui/card'
import { OrderForm } from '../order-form'
import { QueueStatus } from '../queue-status'
import styles from './new-order.module.css'

type Props = {
  options: { printTypes: OptionsApi; designers: OptionsApi }
  onAdd: (order: OrderInput, session: string) => Promise<boolean>
}

// Form tambah pesanan. Siapa pun bisa mengisi dan menyimpan kapan saja. Setiap penyimpanan membawa
// nomor antrian pengirimnya; bila beberapa orang menyimpan bersamaan, urutan di daftar mengikuti nomor itu.
export function NewOrder({ options, onAdd }: Props) {
  const queue = useQueue()

  const handleSubmit = async (order: OrderInput) => {
    const ok = await onAdd(order, queue.sessionId)
    if (ok) await queue.renew()
    return ok
  }

  return (
    <Card elevation="high" className={styles.card}>
      <h2 className={styles.title}>Tambah list</h2>
      <QueueStatus ticket={queue.ticket} error={queue.error} />
      <OrderForm options={options} resetOnSuccess onSubmit={handleSubmit} />
    </Card>
  )
}
