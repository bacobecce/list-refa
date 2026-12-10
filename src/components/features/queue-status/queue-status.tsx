import type { QueueStatus as Status } from '../../../hooks/use-queue'
import { Button } from '../../ui/button'
import styles from './queue-status.module.css'

type Props = {
  status: Status
  position: number | null
  error: string | null
  onRejoin: () => void
}

export function QueueStatus({ status, position, error, onRejoin }: Props) {
  if (status === 'turn') {
    return (
      <p className={`${styles.box} ${styles.turn}`} role="status">
        <span className={styles.dot} aria-hidden="true" />
        Giliran Anda. Silakan isi form. Giliran dilepas otomatis bila tidak ada aktivitas 3 menit.
      </p>
    )
  }
  if (status === 'waiting' && position !== null) {
    const ahead = position - 1
    return (
      <p className={`${styles.box} ${styles.wait}`} role="status">
        <span className={styles.dot} aria-hidden="true" />
        Antrian ke-{position}. Ada {ahead} orang di depan Anda sedang mengisi atau menunggu. Form terbuka otomatis saat giliran Anda tiba.
      </p>
    )
  }
  if (status === 'idle') {
    return (
      <div className={`${styles.box} ${styles.wait}`} role="status">
        <span>Giliran dilepas karena tidak ada aktivitas. Isian Anda masih tersimpan di form.</span>
        <Button onClick={onRejoin}>Masuk antrian lagi</Button>
      </div>
    )
  }
  if (status === 'error') {
    return (
      <p className={`${styles.box} ${styles.fail}`} role="alert">
        Tidak bisa terhubung ke antrian: {error}. Pastikan file supabase/pesanan.sql sudah dijalankan.
      </p>
    )
  }
  return <p className={`${styles.box} ${styles.wait}`} role="status">Menghubungkan ke antrian…</p>
}
