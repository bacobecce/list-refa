import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { ConfirmDialog } from '../../components/ui/confirm-dialog'
import { ListForm } from '../../components/features/list-form'
import { ListView } from '../../components/features/list-view'
import { useItems } from '../../hooks/use-items'
import { buildMessage, buildWhatsAppUrl } from '../../lib/whatsapp'
import styles from './home.module.css'

export function Home() {
  const { items, loading, error, add, remove, reset } = useItems()
  const [confirmReset, setConfirmReset] = useState(false)
  const [copied, setCopied] = useState(false)
  const empty = items.length === 0

  const sendToWhatsApp = () => {
    window.open(buildWhatsAppUrl(buildMessage(items)), '_blank', 'noopener,noreferrer')
  }

  // Cadangan bila list terlalu panjang untuk link WhatsApp.
  const copyMessage = async () => {
    await navigator.clipboard.writeText(buildMessage(items))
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

      <ListForm onSubmit={add} />

      {error && <p className={styles.error} role="alert">{error}</p>}

      <h2 className={styles.heading}>Daftar</h2>
      {loading ? <p className={styles.loading}>Memuat…</p> : <ListView items={items} onDelete={remove} />}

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
        message="Hapus SEMUA list dari database? Data tidak bisa dikembalikan."
        confirmLabel="Ya, reset semua"
        onCancel={() => setConfirmReset(false)}
        onConfirm={handleReset}
      />
    </main>
  )
}
