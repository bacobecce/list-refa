import { useState, type FocusEvent, type KeyboardEvent } from 'react'
import { Button } from '../../ui/button'
import { Textarea } from '../../ui/textarea'
import styles from './item-editor.module.css'

type Props = {
  value: string
  label: string
  onSave: (content: string) => Promise<boolean>
  onCancel: () => void
}

// Satu item = satu baris, jadi baris baru (misalnya dari hasil tempel) dijadikan spasi.
const clean = (text: string) => text.replace(/\s*[\r\n]+\s*/g, ' ').trim()

export function ItemEditor({ value, label, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState(value)
  const [saving, setSaving] = useState(false)
  const content = clean(draft)

  const handleSave = async () => {
    if (saving || !content) return
    if (content === value) {
      onCancel()
      return
    }
    setSaving(true)
    await onSave(content)
    setSaving(false)
  }

  // Enter menyimpan, Esc membatalkan. Enter saat memilih saran ketikan (IME) diabaikan.
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape' && !saving) onCancel()
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSave()
    }
  }

  // Kursor di akhir teks, jadi bisa langsung melanjutkan mengetik.
  const caretToEnd = (e: FocusEvent<HTMLTextAreaElement>) => {
    const end = e.currentTarget.value.length
    e.currentTarget.setSelectionRange(end, end)
  }

  return (
    <div className={styles.edit}>
      <Textarea
        autoFocus
        className={styles.field}
        aria-label={label}
        value={draft}
        readOnly={saving}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={caretToEnd}
      />
      <div className={styles.actions}>
        <Button variant="ghost" className={styles.small} onClick={onCancel} disabled={saving}>
          Batal
        </Button>
        <Button className={styles.small} onClick={handleSave} disabled={saving || !content}>
          {saving ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </div>
    </div>
  )
}
