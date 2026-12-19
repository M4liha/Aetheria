import HttpError from '../utils/HttpError.js';
import { requireObject, text, throwIfErrors } from '../utils/validation.js';
import { myAuthorId } from './articles.js';

// My profile + email + author_id (null for readers)
export async function me(supabase, user) {
  const { data, error } = await supabase
    .from('users').select('*').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Profile not found.');
  const authorId = await myAuthorId(supabase, user);
  return { ...data, email: user.email, author_id: authorId };
}

// Check the body: names + optional username
function validateMe(body) {
  requireObject(body);
  const errors = {};
  const values = {
    first_name: text(errors, 'first_name', body.first_name, { min: 1, max: 50, required: true }),
    last_name: text(errors, 'last_name', body.last_name, { min: 1, max: 50, required: true }),
  };
  const username = text(errors, 'username', body.username, { min: 3, max: 30 });
  if (username) {
    values.username = username.toLowerCase();
    if (!/^[a-z0-9_]{3,30}$/.test(values.username)) {
      errors.username = 'Letters, numbers or _ only.';
    }
  }
  throwIfErrors(errors);
  return values;
}

// Edit my names / username
export async function updateMe(supabase, user, body) {
  const values = validateMe(body);
  const { error } = await supabase.from('users').update(values).eq('user_id', user.id);
  if (error?.code === '23505') {
    throw new HttpError(409, 'Username already taken.', { username: 'Already taken.' });
  }
  if (error) throw error;
  return me(supabase, user);
}

// Become a writer: role first, then the authors row
export async function becomeAuthor(supabase, user) {
  const profile = await me(supabase, user);
  if (profile.user_role === 'author') throw new HttpError(409, 'You are already a writer.');

  const { error: roleError } = await supabase
    .from('users').update({ user_role: 'author' }).eq('user_id', user.id);
  if (roleError) throw roleError;

  const { error: authorError } = await supabase.from('authors').