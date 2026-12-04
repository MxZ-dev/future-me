import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL ?? 'https://ddmldlqxinxktvphmpto.supabase.co'
const key = import.meta.env.VITE_SUPABASE_KEY ?? 'sb_publishable_VQl_IKBJJsDcDzTDUR1fKw_yN5RlZrG'

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
})
export const SUPABASE_URL = url
