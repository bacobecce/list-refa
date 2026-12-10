import { supabase } from './supabase'
import type { Item, OrderInput } from '../types/item'

const TABLE = 'items'

const second = (iso: string) => Math.floor(new Date(iso).getTime() / 1000)

// Urut berdasarkan waktu simpan (terlama -> terbaru). Pesanan yang disimpan pada detik yang sama
// ("bersamaan") diurutkan menurut nomor antrian pengisinya; id jadi penentu terakhir.
export async function fetchItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })
  if (error) throw error
  return (data ?? []).sort(
    (a, b) => second(a.created_at) - second(b.created_at) || (a.queue_no ?? 0) - (b.queue_no ?? 0) || a.id - b.id,
  )
}

// Disimpan lewat fungsi server supaya nomor antrian sesi ini tercatat bersama pesanannya.
// content diisi nama customer: kolom lama itu wajib terisi dan dipakai sebagai cadangan tampilan.
export async function addItem(order: OrderInput, session: string): Promise<void> {
  const { error } = await supabase.rpc('queue_add_order', {
    p_session: session,
    p_customer: order.customer,
    p_print_type: order.print_type,
    p_qty: order.qty,
    p_designer: order.designer,
    p_paid: order.paid,
    p_ops_no: order.ops_no,
    p_refa_no: order.refa_no,
  })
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
