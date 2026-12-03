export const toMessage = (e: unknown) => (e as { message?: string })?.message ?? 'Terjadi kesalahan'
