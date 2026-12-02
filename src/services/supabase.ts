import { createClient } from '@supabase/supabase-js'

// Di React Native (Expo) nama variabelnya process.env.EXPO_PUBLIC_...
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  throw new Error('File .env belum diisi: VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY')
}

export const supabase = createClient(url, key)
