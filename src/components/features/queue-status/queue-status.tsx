import styles from './queue-status.module.css'

type Props = {
  ticket: number | null
  error: string | null
}

export function QueueStatus({ ticket, error }: Props) {
  if (ticket !== null) {
    return (
      <p className={`${styles.box} ${styles.turn}`} role="status">
        <span className={styles.dot} aria-hidden="true" />
        <span>
          Nomor antrian Anda: <strong>#{ticket}</strong>. Isi dan simpan kapan saja. Bila beberapa orang menyimpan
          bersamaan, urutannya mengikuti nomor antrian.
        </span>
      </p>
    )
  }
  if (error) {
    return (
      <p className={`${styles.box} ${styles.fail}`} role="alert">
        Tidak bisa mengambil nomor antrian: {error}. Pastikan file supabase/pesanan.sql sudah dijalankan.
      </p>
    )
  }
  return <p className={`${styles.box} ${styles.wait}`} role="status">Mengambil nomor antrian…</p>
}
