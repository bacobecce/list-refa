import type { Item, Option } from '../types/item'
import { buildRecap } from './recap'

// Isian yang diketik beberapa baris dijadikan satu baris dipisah koma, supaya susunan pesan tidak berantakan.
const oneLine = (text: string) => text.replace(/\s*[\r\n]+\s*/g, ', ').trim()

// Satu pesanan jadi satu baris ringkas ditambah baris OPS dan REFA. Ubah format pesan WhatsApp cukup di fungsi ini.
//
//   1. Budi - K230 1 sisi - 12 lbr - Widy - (lunas) ✅
//   - no ops = RC-00405
//   - no refa = B5846
//   2. Dani - K150 1 sisi - 5 lbr - Widy ⛔
function buildEntry(item: Item, number: number): string {
  // Item lama (sebelum form baru) hanya punya satu teks.
  if (!item.customer) return `${number}. ${oneLine(item.content)}`

  const parts = [
    oneLine(item.customer),
    item.print_type,
    item.qty > 0 ? `${item.qty} lbr` : '',
    item.designer,
  ].filter(Boolean)
  const lines = [`${number}. ${parts.join(' - ')}${item.paid ? ' - (lunas) ✅' : ' ⛔'}`]
  if (item.ops_no.trim()) lines.push(`- no ops = ${oneLine(item.ops_no)}`)
  if (item.refa_no.trim()) lines.push(`- no refa = ${oneLine(item.refa_no)}`)
  return lines.join('\n')
}

// Satu pesan berisi: judul (tebal di WhatsApp lewat *teks*), daftar bernomor, lalu rekap harga.
// Antar bagian dipisah satu baris kosong. Rekap dilewati bila belum ada jenis cetakan yang terpakai.
export function buildMessage(items: Item[], title = '', printTypes: Option[] = []): string {
  const list = items.map((item, i) => buildEntry(item, i + 1)).join('\n')
  const heading = title.replace(/\*/g, '').replace(/\s+/g, ' ').trim()
  const recap = buildRecap(items, printTypes).text
  return [heading && `*${heading}*`, list, recap].filter(Boolean).join('\n\n')
}

export function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
