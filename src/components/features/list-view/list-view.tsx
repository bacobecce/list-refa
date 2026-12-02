import type { Item } from '../../../types/item'
import { Button } from '../../ui/button'
import styles from './list-view.module.css'

type Props = { items: Item[]; onDelete: (id: number) => void }

// <ol> menomori otomatis, jadi nomor langsung tersusun ulang setelah ada item dihapus.
export function ListView({ items, onDelete }: Props) {
  if (items.length === 0) return <p className={styles.empty}>Daftar masih kosong. Tambahkan list di atas.</p>

  return (
    <ol className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={styles.row}>
          <div className={styles.inner}>
            <span className={styles.text}>{item.content}</span>
            <Button variant="ghost" onClick={() => onDelete(item.id)} aria-label={`Hapus ${item.content}`}>
              Hapus
            </Button>
          </div>
        </li>
      ))}
    </ol>
  )
}
