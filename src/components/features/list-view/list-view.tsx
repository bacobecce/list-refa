import { useState, type CSSProperties } from 'react'
import type { Item } from '../../../types/item'
import { Button } from '../../ui/button'
import { ItemEditor } from '../item-editor'
import styles from './list-view.module.css'

type Props = {
  items: Item[]
  onEdit: (id: number, content: string) => Promise<boolean>
  onDelete: (id: number) => void | Promise<unknown>
}

function PencilIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  )
}

export function ListView({ items, onEdit, onDelete }: Props) {
  const [seen, setSeen] = useState(() => new Set(items.map((item) => item.id)))
  const [fresh, setFresh] = useState(() => new Set<number>())
  const [leaving, setLeaving] = useState<number | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)

  // Item yang muncul setelah muatan awal ditandai "baru" agar mendapat animasi sorot.
  const added = items.filter((item) => !seen.has(item.id)).map((item) => item.id)
  if (added.length > 0) {
    setSeen(new Set([...seen, ...added]))
    setFresh(new Set([...fresh, ...added]))
  }

  // Abaikan item yang sedang diedit bila ternyata sudah hilang (misalnya dihapus dari perangkat lain).
  const activeId = items.some((item) => item.id === editingId) ? editingId : null

  // Beri waktu animasi keluar sebelum data benar-benar dihapus.
  const handleDelete = (id: number) => {
    setLeaving(id)
    setTimeout(async () => {
      await onDelete(id)
      setLeaving(null)
    }, 220)
  }

  // Editor ditutup hanya bila perubahan berhasil disimpan.
  const handleEdit = async (id: number, content: string) => {
    const ok = await onEdit(id, content)
    if (ok) setEditingId(null)
    return ok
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
  // Mengedit hanya mengubah isi item (id dan created_at tetap), jadi nomornya tidak bergeser.
  return (
    <ol className={styles.list}>
      {items.map((item, index) => {
        const isFresh = fresh.has(item.id)
        const editing = activeId === item.id
        const classes = [
          styles.row,
          isFresh && styles.fresh,
          leaving === item.id && styles.leaving,
          editing && styles.editing,
        ]
        return (
          <li
            key={item.id}
            className={classes.filter(Boolean).join(' ')}
            style={{ '--i': isFresh ? 0 : Math.min(index, 8) } as CSSProperties}
          >
            <span className={styles.badge}>{index + 1}</span>
            {editing ? (
              <ItemEditor
                value={item.content}
                label={`Isi item ${index + 1}`}
                onSave={(content) => handleEdit(item.id, content)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                <span className={styles.text}>{item.content}</span>
                <span className={styles.actions}>
                  <Button
                    variant="icon"
                    className={styles.editBtn}
                    aria-label={`Ubah ${item.content}`}
                    disabled={activeId !== null}
                    onClick={() => setEditingId(item.id)}
                  >
                    <PencilIcon />
                  </Button>
                  <Button variant="icon" aria-label={`Hapus ${item.content}`} onClick={() => handleDelete(item.id)}>
                    ✕
                  </Button>
                </span>
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
}
