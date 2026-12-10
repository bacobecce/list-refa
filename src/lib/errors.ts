export const toMessage = (e: unknown) => {
  const err = e as { message?: string; code?: string }
  if (err?.code === '23505') return 'Nama itu sudah ada di daftar.'
  return err?.message ?? 'Terjadi kesalahan'
}
