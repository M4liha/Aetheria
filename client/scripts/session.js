import { reactive } from 'vue';
import { supabase } from './supabase.js';
import { getMe } from './api.js';

// Who is logged in (shared by every screen)
export const session = reactive({ user: null, profile: null });

// Reload the user + their profile from the API
export async function refreshProfile() {
  const { data } = await supabase.auth.getSession();
  session.user = data.session?.user ?? null;
  try {
    session.profile = session.user ? await getMe() : null;
  } catch {
    session.profile = null;
  }
}

// Log in
export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw { status: 401, message: 'Wrong email or password.', fields: {} };
  await refreshProfile();
}

// Sign up (false = Supabase wants an email confirmation first)
export async function signUp({ email, password, first_name, last_name, username, user_role }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { first_name, last_name, username, user_role } },
  });
  if (error) throw { status: 400, message: error.message, fields: {} };
  if (data.session) await refreshProfile();
  return data.session !== null;
}

// Log out
export async function signOut() {
  await supabase.auth.signOut();
  session.user = null;
  session.profile = null;
}

export const isLoggedIn = () => session.user !== null;
export const isAuthor = () => session.profile?.user_role === 'author';