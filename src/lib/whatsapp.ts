import type { Item } from '../types/item'

// Seluruh list digabung jadi satu pesan bernomor.
export function buildMessage(items: Item[]): string {
  return items.map((item, i) => `${i + 1}. ${item.content}`).join('\n')
}

export function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
