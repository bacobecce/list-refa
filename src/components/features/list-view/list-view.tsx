import { useState, type CSSProperties } from 'react'
import type { Item } from '../../../types/item'
import { Button } from '../../ui/button'
import styles from './list-view.module.css'

type Props = { items: Item[]; onDelete: (id: number) => void | Promise<unknown> }

export function ListView({ items, onDelete }: Props) {
  const [seen, setSeen] = useState(() => new Set(items.map((item) => item.id)))
  const [fresh, setFresh] = useState(() => new Set<number>())
  const [leaving, setLeaving] = useState<number | null>(null)

  // Item yang muncul setelah muatan awal ditandai "baru" agar mendapat animasi sorot.
  const added = items.filter((item) => !seen.has(item.id)).map((item) => item.id)
  if (added.length > 0) {
    setSeen(new Set([...seen, ...added]))
    setFresh(new Set([...fresh, ...added]))
  }

  // Beri waktu animasi keluar sebelum data benar-benar dihapus.
  const handleDelete = (id: number) => {
    setLeaving(id)
    setTimeout(async () => {
      await onDelete(id)
      setLeaving(null)
    }, 220)
  }

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon} aria-hidden="true">📝</span>
        <p><strong>Daftar masih kosong</strong></p>
        <p>Tambahkan list di atas, satu baris satu item.</p>
      </div>
    )
  }

  // Nomor di badge dihitung dari urutan, jadi otomatis tersusun ulang setelah ada yang dihapus.
  return (
    <ol className={styles.list}>
      {items.map((item, index) => {
        const isFresh = fresh.has(item.id)
        const classes = [styles.row, isFresh && styles.fresh, leaving === item.id && styles.leaving]
        return (
          <li
            key={item.id}
            className={classes.filter(Boolean).join(' ')}
            style={{ '--i': isFresh ? 0 : Math.min(index, 8) } as CSSProperties}
          >
            <span className={styles.badge}>{index + 1}</span>
            <span className={styles.text}>{item.content}</span>
            <Button variant="icon" aria-label={`Hapus ${item.content}`} onClick={() => handleDelete(item.id)}>
              ✕
            </Button>
          </li>
        )
      })}
    </ol>
  )
}
