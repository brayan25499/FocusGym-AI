import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('your-supabase-project')) {
  console.warn('Supabase URL or Anon Key is missing or using placeholder. Database operations will fail.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
