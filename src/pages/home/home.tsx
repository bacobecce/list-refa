import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { ConfirmDialog } from '../../components/ui/confirm-dialog'
import { ListForm } from '../../components/features/list-form'
import { ListTitle } from '../../components/features/list-title'
import { ListView } from '../../components/features/list-view'
import { useItems } from '../../hooks/use-items'
import { useListTitle } from '../../hooks/use-list-title'
import { buildMessage, buildWhatsAppUrl } from '../../lib/whatsapp'
import styles from './home.module.css'

export function Home() {
  const { items, loading, error, add, edit, remove, reset } = useItems()
  const { title, error: titleError, save: saveTitle } = useListTitle()
  const errorMessage = error ?? titleError
  const [confirmReset, setConfirmReset] = useState(false)
  const [copied, setCopied] = useState(false)
  const empty = items.length === 0

  const sendToWhatsApp = () => {
    window.open(buildWhatsAppUrl(buildMessage(items, title)), '_blank', 'noopener,noreferrer')
  }

  // Cadangan bila list terlalu panjang untuk link WhatsApp.
  const copyMessage = async () => {
    await navigator.clipboard.writeText(buildMessage(items, title))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleReset = async () => {
    await reset()
    setConfirmReset(false)
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>List REFA</h1>
        <span key={items.length} className={styles.count}>{items.length} item</span>
      </header>

      <ListTitle title={title} onSave={saveTitle} />

      <ListForm onSubmit={add} />

      {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}

      <h2 className={styles.heading}>Daftar</h2>
      {loading ? <p className={styles.loading}>Memuat…</p> : <ListView items={items} onEdit={edit} onDelete={remove} />}

      <div className={styles.bar}>
        <Button onClick={sendToWhatsApp} disabled={empty}>Kirim ke WhatsApp</Button>
        <Button variant="ghost" onClick={copyMessage} disabled={empty}>
          {copied ? '✓ Tersalin' : 'Salin teks'}
        </Button>
        <Button variant="danger" onClick={() => setConfirmReset(true)} disabled={empty}>
          Reset semua
        </Button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        message="Hapus SEMUA item list dari database? Judul list tetap tersimpan. Item yang dihapus tidak bisa dikembalikan."
        confirmLabel="Ya, reset semua"
        onCancel={() => setConfirmReset(false)}
        onConfirm={handleReset}
      />
    </main>
  )
}
