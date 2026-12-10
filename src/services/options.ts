import { supabase } from './supabase'
import type { Option, OptionKind } from '../types/item'

// Kolom di tabel items yang menyimpan nama pilihan tiap jenis.
const ITEM_COLUMN = { print_types: 'print_type', designers: 'designer' } as const

// Urut sesuai waktu dibuat, jadi pilihan awal (mis. Widy, Takim) tetap di atas.
export async function fetchOptions(kind: OptionKind): Promise<Option[]> {
  const columns = kind === 'print_types' ? 'id, name, price' : 'id, name'
  const { data, error } = await supabase.from(kind).select(columns).order('id', { ascending: true })
  if (error) throw error
  return (data ?? []) as unknown as Option[]
}

// price hanya dipakai untuk jenis cetakan.
export async function addOption(kind: OptionKind, name: string, price?: number): Promise<void> {
  const row: { name: string; price?: number } = kind === 'print_types' ? { name, price: price ?? 0 } : { name }
  const { error } = await supabase.from(kind).insert(row)
  if (error) throw error
}

// Bila nama berubah, pesanan yang sudah memakai nama lama ikut diperbarui supaya tetap cocok
// (penting untuk rekap harga yang mencocokkan pesanan dengan jenis cetakan lewat nama).
export async function updateOption(kind: OptionKind, id: number, oldName: string, name: string, price?: number): Promise<void> {
  const patch = kind === 'print_types' && price !== undefined ? { name, price } : { name }
  const { data, error } = await supabase.from(kind).update(patch).eq('id', id).select('id')
  if (error) throw error
  if (!data || data.length === 0) throw new Error('Perubahan tidak tersimpan: pilihan sudah dihapus atau izin edit belum aktif.')
  if (oldName !== name) {
    const column = ITEM_COLUMN[kind]
    const { error: itemsError } = await supabase.from('items').update({ [column]: name }).eq(column, oldName)
    if (itemsError) throw itemsError
  }
}

export async function deleteOption(kind: OptionKind, id: number): Promise<void> {
  const { error } = await supabase.from(kind).delete().eq('id', id)
  if (error) throw error
}
