import { useState } from 'react'
import { Button } from '../../ui/button'
import { Textarea } from '../../ui/textarea'
import styles from './list-form.module.css'

type Props = { onSubmit: (lines: string[]) => Promise<boolean> }

export function ListForm({ onSubmit }: Props) {
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async () => {
    const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
    if (lines.length === 0) return
    setSaving(true)
    const ok = await onSubmit(lines)
    if (ok) setText('')
    setSaving(false)
  }

  return (
    <section className={styles.form}>
      <label htmlFor="list-input" className={styles.label}>
        Tambah list (satu baris = satu item)
      </label>
      <Textarea
        id="list-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={'Item pertama\nItem kedua\nItem ketiga'}
      />
      <Button onClick={handleSubmit} disabled={saving || !text.trim()}>
        {saving ? 'Menyimpan…' : 'Simpan ke daftar'}
      </Button>
    </section>
  )
}
