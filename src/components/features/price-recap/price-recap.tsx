import { useMemo } from 'react'
import type { Item, Option } from '../../../types/item'
import { buildRecap } from '../../../lib/recap'
import { Card } from '../../ui/card'
import styles from './price-recap.module.css'

type Props = { items: Item[]; printTypes: Option[] }

// Pratinjau rekap harga. Teks yang sama ikut terkirim di pesan WhatsApp (lihat lib/whatsapp.ts).
export function PriceRecap({ items, printTypes }: Props) {
  const recap = useMemo(() => buildRecap(items, printTypes), [items, printTypes])

  if (!recap.text) return null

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
    </Card>
  )
}
