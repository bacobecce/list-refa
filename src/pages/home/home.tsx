import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { ConfirmDialog } from '../../components/ui/confirm-dialog'
import { NewOrder } from '../../components/features/new-order'
import { ListTitle } from '../../components/features/list-title'
import { ListView } from '../../components/features/list-view'
import { PriceRecap } from '../../components/features/price-recap'
import { useItems } from '../../hooks/use-items'
import { useOptions } from '../../hooks/use-options'
import { useListTitle } from '../../hooks/use-list-title'
import { buildMessage, buildWhatsAppUrl } from '../../lib/whatsapp'
import styles from './home.module.css'

export function Home() {
  const { items, loading, error, add, edit, remove, reset } = useItems()
  const { title, error: titleError, save: saveTitle } = useListTitle()
  const printTypes = useOptions('print_types')
  const designers = useOptions('designers')
  const options = { printTypes, designers }
  const errorMessage = error ?? titleError
  const [confirmReset, setConfirmReset] = useState(false)
  const [copied, setCopied] = useState(false)
  const empty = items.length === 0

  const sendToWhatsApp = () => {
    window.open(buildWhatsAppUrl(buildMessage(items, title, printTypes.options)), '_blank', 'noopener,noreferrer')
  }

  // Cadangan bila list terlalu panjang untuk link WhatsApp.
  const copyMessage = async () => {
    await navigator.clipboard.writeText(buildMessage(items, title, printTypes.options))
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

      <NewOrder options={options} onAdd={add} />

      {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}

      <h2 className={styles.heading}>Daftar</h2>
      {loading ? <p className={styles.loading}>Memuat…</p> : <ListView items={items} options={options} onEdit={edit} onDelete={remove} />}

      {!loading && <PriceRecap items={items} printTypes={printTypes.options} />}

      <div className={styles.bar}>
        <Button onClick={sendToWhatsApp} disabled={empty}>Kirim ke WhatsApp</Button>
        <Button variant="ghost" onClick={copyMessage} disabled={empty}>
          {copied ? '✓ Tersalin' : 'Salin'}
        </Button>
        <Button variant="danger" onClick={() => setConfirmReset(true)} disabled={empty}>
          Reset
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
