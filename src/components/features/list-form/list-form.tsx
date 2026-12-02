import { useState } from 'react'
import { Button } from '../../ui/button'
import { Card } from '../../ui/card'
import { Textarea } from '../../ui/textarea'
import styles from './list-form.module.css'

type Props = { onSubmit: (lines: string[]) => Promise<boolean> }

export function ListForm({ onSubmit }: Props) {
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)

  const handleSubmit = async () => {
    if (lines.length === 0) return
    setSaving(true)
    const ok = await onSubmit(lines)
    if (ok) setText('')
    setSaving(false)
  }

  return (
    <Card elevation="high" className={styles.form}>
      <label htmlFor="list-input" className={styles.label}>Tambah list</label>
      <p className={styles.hint}>Satu baris = satu item. Menempel banyak baris sekaligus juga bisa.</p>
      <Textarea
        id="list-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={'Item pertama\nItem kedua\nItem ketiga'}
      />
      <div className={styles.footer}>
        <span key={lines.length} className={styles.count}>
          {lines.length === 0 ? 'Belum ada item' : `${lines.length} item siap disimpan`}
        </span>
        <Button onClick={handleSubmit} disabled={saving || lines.length === 0}>
          {saving ? 'Menyimpan…' : 'Simpan ke daftar'}
        </Button>
      </div>
    </Card>
  )
}
