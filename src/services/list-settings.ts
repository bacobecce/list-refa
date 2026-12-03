import { supabase } from './supabase'

const TABLE = 'list_settings'

// Tabel ini hanya punya satu baris (id = 1). Reset item tidak menyentuhnya.
export async function fetchTitle(): Promise<string> {
  const { data, error } = await supabase.from(TABLE).select('title').eq('id', 1).maybeSingle()
  if (error) throw error
  return data?.title ?? ''
}

export async function saveTitle(title: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE)
    .upsert({ id: 1, title, updated_at: new Date().toISOString() })
  if (error) throw error
}
