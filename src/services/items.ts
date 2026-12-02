import { supabase } from './supabase'
import type { Item } from '../types/item'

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

export async function addItems(lines: string[]): Promise<void> {
  const { error } = await supabase.from(TABLE).insert(lines.map((content) => ({ content })))
  if (error) throw error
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
