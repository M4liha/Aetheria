import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

// One Supabase client for the browser (login, logout, token)
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);