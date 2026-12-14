import { createClient } from '@supabase/supabase-js';

export function supabaseForRequest(req) {
  // Get the token from the request header ("Bearer eyJ...")
  const authHeader = req.headers.authorization;
  const token = authHeader ? authHeader.replace('Bearer ', '') : null;

  // Create a Supabase client for this request
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
    global: {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    },
    auth: {
      // the server doesn't keep sessions between requests 
      persistSession: false, 
      // Each client only lives for one request, so it never needs to refresh the token, and this avoids an unnecessary timer.
      autoRefreshToken: false, 
    },
  });
}