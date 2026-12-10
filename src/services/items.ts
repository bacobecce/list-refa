import { supabase } from './supabase'
import type { Item, OrderInput } from '../types/item'

const TABLE = 'items'

// Urut terlama -> terbaru. id jadi penentu urutan bila beberapa item masuk bersamaan.
export async function fetchItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })
  if (error) throw error
  return data ?? []
}

// content diisi nama customer: kolom lama itu wajib terisi dan dipakai sebagai cadangan tampilan.
export async function addItem(order: OrderInput): Promise<void> {
  const { error } = await supabase.from(TABLE).insert({ content: order.customer, ...order })
  if (error) throw error
}

// id dan created_at (penentu nomor urut) tidak disentuh, jadi item tetap berada di urutan yang sama.
export async function updateItem(id: number, order: OrderInput): Promise<void> {
  const { data, error } = await supabase
    .from(TABLE)
    .update({ content: order.customer, ...order })
    .eq('id', id)
    .select('id')
  if (error) throw error
  // Update yang ditolak RLS atau mengenai item yang sudah terhapus tidak menghasilkan error, hanya nol baris.
  if (!data || data.length === 0) {
    throw new Error('Perubahan tidak tersimpan: item sudah dihapus atau izin edit di Supabase belum aktif.')
  }
}

export async function deleteItem(id: number): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

// Supabase mewajibkan filter pada delete, jadi dipakai filter yang cocok ke semua baris.
export async function resetItems(): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().gte('id', 0)
  if (error) throw error
}
