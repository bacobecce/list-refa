import type { QueueStatus as Status } from '../../../hooks/use-queue'
import { Button } from '../../ui/button'
import styles from './queue-status.module.css'

type Props = {
  status: Status
  position: number | null
  error: string | null
  // true = ada isian yang ditahan dan akan disimpan otomatis saat giliran tiba.
  pending: boolean
  onRejoin: () => void
  onCancelPending: () => void
}

export function QueueStatus({ status, position, error, pending, onRejoin, onCancelPending }: Props) {
  if (status === 'turn') {
    return (
      <p className={`${styles.box} ${styles.turn}`} role="status">
        <span className={styles.dot} aria-hidden="true" />
        {pending
          ? 'Giliran Anda tiba. Menyimpan isian Anda…'
          : 'Giliran Anda. Silakan isi form. Giliran dilepas otomatis bila tidak ada aktivitas 3 menit.'}
      </p>
    )
  }

  if (pending && (status === 'waiting' || status === 'connecting' || status === 'idle' || status === 'error')) {
    return (
      <div className={`${styles.box} ${styles.wait}`} role="status">
        <span>
          Isian Anda ditahan sementara dan masuk otomatis saat giliran Anda tiba
          {position !== null ? ` (antrian ke-${position}, ${position - 1} orang di depan)` : ''}.
          Jangan tutup halaman ini.
        </span>
        <Button variant="ghost" onClick={onCancelPending}>Batalkan, ubah isian</Button>
      </div>
    )
  }

  if (status === 'waiting' && position !== null) {
    return (
      <p className={`${styles.box} ${styles.wait}`} role="status">
        <span className={styles.dot} aria-hidden="true" />
        Antrian ke-{position}, ada {position - 1} orang di depan Anda. Anda boleh mengisi form sekarang; setelah
        Simpan ditekan, isian ditahan dan masuk otomatis saat giliran Anda tiba.
      </p>
    )
  }

  if (status === 'idle') {
    return (
      <div className={`${styles.box} ${styles.wait}`} role="status">
        <span>Giliran dilepas karena tidak ada aktivitas. Isian Anda masih ada di form.</span>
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
