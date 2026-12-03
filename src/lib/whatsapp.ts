import type { Item } from '../types/item'

// Judul (bila ada) dicetak tebal di WhatsApp dengan *teks*, lalu satu baris kosong, lalu daftar bernomor.
export function buildMessage(items: Item[], title = ''): string {
  const list = items.map((item, i) => `${i + 1}. ${item.content}`).join('\n')
  const heading = title.replace(/\*/g, '').replace(/\s+/g, ' ').trim()
  return heading ? `*${heading}*\n\n${list}` : list
}

export function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
