export type Item = {
  id: number
  // Data lama hanya punya content. Item baru mengisi content = nama customer.
  content: string
  created_at: string
  customer: string
  print_type: string
  qty: number
  designer: string
  paid: boolean
  ops_no: string
  refa_no: string
  // Nomor antrian pengisi saat pesanan disimpan. Kosong pada data lama.
  queue_no: number | null
}

// Isian satu pesanan dari form.
export type OrderInput = {
  customer: string
  print_type: string
  qty: number
  designer: string
  paid: boolean
  ops_no: string
  refa_no: string
}

// price hanya ada pada jenis cetakan.
export type Option = { id: number; name: string; price?: number }
export type OptionKind = 'print_types' | 'designers'
