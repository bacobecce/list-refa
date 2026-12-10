import { createClient } from '@supabase/supabase-js'

// Di React Native (Expo) nama variabelnya process.env.EXPO_PUBLIC_...
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
export const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('File .env belum diisi: VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY')
}

export const supabase = createClient(supabaseUrl, supabaseKey)
