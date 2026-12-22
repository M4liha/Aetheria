import HttpError from '../utils/HttpError.js';
import { requireObject, text, imageUrl, throwIfErrors } from '../utils/validation.js';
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
  if ('avatar_url' in body) values.avatar_url = imageUrl(errors, 'avatar_url', body.avatar_url);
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

  const { error: authorError } = await supabase.from('authors').insert({ user_id: user.id });
  if (authorError && authorError.code !== '23505') throw authorError;

  return me(supabase, user);
}

// A writer's public page: names + published public articles
export async function publicProfile(supabase, userId) {
  const { data: profile, error } = await supabase
    .from('users')
    .select('user_id, username, first_name, last_name, user_role, avatar_url')
    .eq('user_id', userId)
    .maybeSingle();
  if (error?.code === '22P02') throw new HttpError(404, 'Writer not found.');
  if (error) throw error;
  if (!profile) throw new HttpError(404, 'Writer not found.');

  // Their public collections (readers can have a collection too)
  const { data: collections, error: collectionsError } = await supabase
    .from('collections')
    .select('collection_id, name, description')
    .eq('user_id', userId)
    .eq('visibility', 'public')
    .order('created_at', { ascending: false });
  if (collectionsError) throw collectionsError;

  const authorId = await myAuthorId(supabase, { id: userId });
  if (!authorId) return { ...profile, articles: [], collections };

  const { data: articles, error: articlesError } = await supabase
    .from('articles')
    .select('article_id, title, description, tags, created_at, cover_url, chapters(count)')
    .eq('author_id', authorId)
    .eq('status', 'published')
    .eq('visibility', 'public')
    .order('created_at', { ascending: false });
  if (articlesError) throw articlesError;
  return { ...profile, articles, collections };
}