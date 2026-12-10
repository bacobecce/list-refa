import { useMemo, useState } from 'react'
import type { Item, Option } from '../../../types/item'
import { buildRecap } from '../../../lib/recap'
import { buildWhatsAppUrl } from '../../../lib/whatsapp'
import { Button } from '../../ui/button'
import { Card } from '../../ui/card'
import styles from './price-recap.module.css'

type Props = { items: Item[]; printTypes: Option[] }

// Rekap harga dari semua pesanan di daftar: jumlah lembar per jenis cetakan x harga jenis itu.
export function PriceRecap({ items, printTypes }: Props) {
  const recap = useMemo(() => buildRecap(items, printTypes), [items, printTypes])
  const [copied, setCopied] = useState(false)

  if (!recap.text) return null

  const copy = async () => {
    await navigator.clipboard.writeText(recap.text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const send = () => window.open(buildWhatsAppUrl(recap.text), '_blank', 'noopener,noreferrer')

  return (
    <Card className={styles.card}>
      <h2 className={styles.title}>Rekap harga</h2>
      <pre className={styles.text}>{recap.text}</pre>
      {recap.unpriced.length > 0 && (
        <p className={styles.warn} role="alert">
          Harga belum diatur untuk {recap.unpriced.map((u) => u.name).join(', ')}, jadi belum masuk total.
          Isi lewat tombol Kelola pada Jenis cetakan.
        </p>
      )}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={copy}>{copied ? '✓ Tersalin' : 'Salin rekap'}</Button>
        <Button variant="ghost" onClick={send}>Kirim rekap ke WhatsApp</Button>
      </div>
    </Card>
  )
}
