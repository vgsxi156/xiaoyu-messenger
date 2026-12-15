import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(url && anonKey);
export const supabase = isSupabaseConfigured ? createClient(url, anonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage },
}) : null;
export function requireSupabase() {
  if (!supabase) throw new Error('未配置 Supabase，请填写项目根目录 .env 文件中的 VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY。');
  return supabase;
}
