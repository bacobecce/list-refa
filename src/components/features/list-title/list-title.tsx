import { useState } from 'react'
import { Button } from '../../ui/button'
import { Card } from '../../ui/card'
import { Textarea } from '../../ui/textarea'
import styles from './list-title.module.css'

const MAX = 300

type Props = { title: string; onSave: (title: string) => Promise<boolean> }

export function ListTitle({ title, onSave }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)

  const startEdit = () => {
    setDraft(title)
    setEditing(true)
  }

  // Baris baru dijadikan spasi supaya judul tetap satu paragraf di WhatsApp.
  const handleSave = async () => {
    setSaving(true)
    const ok = await onSave(draft.replace(/\s+/g, ' ').trim())
    setSaving(false)
    if (ok) setEditing(false)
  }

  return (
    <Card className={styles.card}>
      <div className={styles.head}>
        <span className={styles.label}>Judul list</span>
        {!editing && (
          <Button variant="ghost" onClick={startEdit}>
            {title ? 'Ubah' : 'Beri judul'}
          </Button>
        )}
      </div>

      {editing ? (
        <div className={styles.edit}>
          <Textarea
            autoFocus
            className={styles.field}
            aria-label="Judul list"
            value={draft}
            maxLength={MAX}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tulis judul list, boleh sampai dua kalimat"
          />
          <div className={styles.footer}>
            <span className={styles.count}>{draft.length}/{MAX}</span>
            <div className={styles.actions}>
              <Button variant="ghost" onClick={() => setEditing(false)}>Batal</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan judul'}</Button>
            </div>
          </div>
        </div>
      ) : title ? (
        <p key={title} className={styles.title}>{title}</p>
      ) : (
        <p className={styles.placeholder}>Belum ada judul. Judul akan dicetak di baris pertama pesan WhatsApp.</p>
      )}
    </Card>
  )
}
