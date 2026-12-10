import { useState, type CSSProperties } from 'react'
import type { OptionsApi } from '../../../hooks/use-options'
import type { Item, OrderInput } from '../../../types/item'
import { Button } from '../../ui/button'
import { OrderForm } from '../order-form'
import styles from './list-view.module.css'

type Props = {
  items: Item[]
  options: { printTypes: OptionsApi; designers: OptionsApi }
  onEdit: (id: number, order: OrderInput) => Promise<boolean>
  onDelete: (id: number) => void | Promise<unknown>
}

// Item lama (sebelum form baru) hanya punya content, tanpa customer.
const isLegacy = (item: Item) => !item.customer

const toInput = (item: Item): OrderInput => ({
  customer: item.customer || item.content,
  print_type: item.print_type,
  qty: item.qty,
  designer: item.designer,
  paid: item.paid,
  ops_no: item.ops_no,
  refa_no: item.refa_no,
})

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

export function ListView({ items, options, onEdit, onDelete }: Props) {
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
  const handleEdit = async (id: number, order: OrderInput) => {
    const ok = await onEdit(id, order)
    if (ok) setEditingId(null)
    return ok
  }

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon} aria-hidden="true">📝</span>
        <p><strong>Daftar masih kosong</strong></p>
        <p>Isi form di atas lalu simpan.</p>
      </div>
    )
  }

  // Nomor di badge dihitung dari urutan, jadi otomatis tersusun ulang setelah ada yang dihapus.
  // Mengedit hanya mengubah isi pesanan (id dan created_at tetap), jadi nomornya tidak bergeser.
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
              <div className={styles.editor}>
                <OrderForm
                  options={options}
                  initial={toInput(item)}
                  submitLabel="Simpan"
                  onSubmit={(order) => handleEdit(item.id, order)}
                  onCancel={() => setEditingId(null)}
                />
              </div>
            ) : (
              <>
                <div className={styles.body}>
                  <div className={styles.head}>
                    <span className={styles.name}>{item.customer || item.content}</span>
                    {!isLegacy(item) && (
                      <span className={item.paid ? styles.paid : styles.unpaid}>
                        {item.paid ? '✓ Lunas' : '✗ Belum'}
                      </span>
                    )}
                  </div>
                  {!isLegacy(item) && (
                    <>
                      <p className={styles.summary}>
                        <span className={styles.type}>{item.print_type}</span>
                        {item.qty > 0 && <span className={styles.qty}>{item.qty} lbr</span>}
                        <span>{item.designer}</span>
                      </p>
                      {(item.ops_no || item.refa_no) && (
                        <p className={styles.codes}>
                          {item.ops_no && <span><b>OPS</b> {item.ops_no}</span>}
                          {item.refa_no && <span><b>REFA</b> {item.refa_no}</span>}
                        </p>
                      )}
                    </>
                  )}
                </div>
                <span className={styles.actions}>
                  <Button
                    variant="icon"
                    className={styles.editBtn}
                    aria-label={`Ubah ${item.customer || item.content}`}
                    disabled={activeId !== null}
                    onClick={() => setEditingId(item.id)}
                  >
                    <PencilIcon />
                  </Button>
                  <Button variant="icon" aria-label={`Hapus ${item.customer || item.content}`} onClick={() => handleDelete(item.id)}>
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
