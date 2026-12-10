import { supabase, supabaseKey, supabaseUrl } from './supabase'

// Mendaftar sekaligus memperpanjang keikutsertaan di antrian. Mengembalikan nomor antrian (1 = giliran sekarang).
export async function pingQueue(session: string): Promise<number> {
  const { data, error } = await supabase.rpc('queue_ping', { p_session: session })
  if (error) throw error
  return data as number
}

export async function leaveQueue(session: string): Promise<void> {
  const { error } = await supabase.rpc('queue_leave', { p_session: session })
  if (error) throw error
}

// Dipakai saat tab ditutup: request biasa bisa dibatalkan browser, request keepalive tetap dikirim.
// Bila tetap gagal, server mengeluarkan peserta sendiri setelah 20 detik tanpa ping.
export function leaveQueueOnClose(session: string): void {
  fetch(`${supabaseUrl}/rest/v1/rpc/queue_leave`, {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json', apikey: supabaseKey },
    body: JSON.stringify({ p_session: session }),
  }).catch(() => {})
}
