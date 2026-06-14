import { createClient } from '@supabase/supabase-js';

// Ganti URL dan Anon Key di bawah dengan yang ada di Dashboard Supabase milikmu (Settings > API)
const supabaseUrl = 'https://vdcsacvcbaoveeoyglbj.supabase.co';
const supabaseAnonKey = 'sb_publishable_nCHHx9PVK1N_CX0EB3G2og_XMk8lT8D';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);