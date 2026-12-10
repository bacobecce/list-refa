import type { Item, Option } from '../types/item'

// 31200 -> "31.200"
export const formatRupiah = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

export type RecapRow = { name: string; price: number; qty: number; subtotal: number }

export type Recap = {
  rows: RecapRow[]
  // Jenis cetakan yang dipakai pesanan tapi harganya belum diatur (atau sudah dihapus dari daftar).
  unpriced: { name: string; qty: number }[]
  total: number
  text: string
}

// Menjumlahkan jumlah lembar semua pesanan per jenis cetakan, lalu mengalikan dengan harga jenis itu.
// Urutan baris mengikuti urutan jenis cetakan di daftar pilihan.
//
//   K230= 2.400x13= 31.200
//   K150= 2.100x5= 10.500
//
//   Total= 41.700
export function buildRecap(items: Item[], printTypes: Option[]): Recap {
  const qtyByName = new Map<string, number>()
  for (const item of items) {
    if (!item.print_type || item.qty <= 0) continue
    qtyByName.set(item.print_type, (qtyByName.get(item.print_type) ?? 0) + item.qty)
  }

  const rows: RecapRow[] = []
  const unpriced: Recap['unpriced'] = []
  const seen = new Set<string>()

  for (const option of printTypes) {
    const qty = qtyByName.get(option.name)
    if (!qty) continue
    seen.add(option.name)
    const price = option.price ?? 0
    if (price > 0) rows.push({ name: option.name, price, qty, subtotal: price * qty })
    else unpriced.push({ name: option.name, qty })
  }
  for (const [name, qty] of qtyByName) {
    if (!seen.has(name)) unpriced.push({ name, qty })
  }

  const total = rows.reduce((sum, row) => sum + row.subtotal, 0)
  const lines = [
    ...rows.map((r) => `${r.name}= ${formatRupiah(r.price)}x${r.qty}= ${formatRupiah(r.subtotal)}`),
    ...unpriced.map((u) => `${u.name}= harga belum diatur (${u.qty} lbr)`),
  ]
  const text = lines.length === 0 ? '' : `${lines.join('\n')}\n\nTotal= ${formatRupiah(total)}`
  return { rows, unpriced, total, text }
}
