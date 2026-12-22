import HttpError from '../utils/HttpError.js';
import { requireObject, text, oneOf, integer, throwIfErrors } from '../utils/validation.js';
import { requireReadableArticle } from './articles.js';

// My collections, newest first
export async function listMine(supabase, user) {
  const { data, error } = await supabase
    .from('collections')
    .select('collection_id, name, description, visibility, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

// One collection + its articles in order (404 if private and not mine)
export async function getOne(supabase, id) {
  const { data: collection, error } = await supabase
    .from('collections')
    .select('collection_id, user_id, name, description, visibility, created_at, users(username)')
    .eq('collection_id', id)
    .maybeSingle();
  if (error) throw error;
  if (!collection) throw new HttpError(404, 'Collection not found.');

  const { data: items, error: itemsError } = await supabase
    .from('collection_articles')
    .select('article_id, position, articles(article_id, title, description, tags, cover_url, chapters(count))')
    .eq('collection_id', id)
    .order('position', { ascending: true });
  if (itemsError) throw itemsError;

  return { ...collection, articles: items };
}

// Check the body: name, description, visibility
function validateCollection(body) {
  requireObject(body);
  const errors = {};
  const values = {
    name: text(errors, 'name', body.name, { min: 1, max: 100, required: true }),
    description: text(errors, 'description', body.description, { max: 500 }),
    visibility: oneOf(errors, 'visibility', body.visibility, ['public', 'unlisted', 'private']),
  };
  throwIfErrors(errors);
  return values;
}

// Collection must exist (404) and be mine (403)
async function loadOwnCollection(supabase, user, id) {
  const { data: collection, error } = await supabase
    .from('collections')
    .select('collection_id, user_id')
    .eq('collection_id', id)
    .maybeSingle();
  if (error) throw error;
  if (!collection) throw new HttpError(404, 'Collection not found.');
  if (collection.user_id !== user.id) throw new HttpError(403, 'This collection is not yours.');
  return collection;
}

// New collection (any logged-in user)
export async function create(supabase, user, body) {
  const values = validateCollection(body);
  const { data, error } = await supabase
    .from('collections')
    .insert({ ...values, user_id: user.id })
    .select('collection_id, name, description, visibility, created_at')
    .single();
  if (error) throw error;
  return data;
}

// Edit my collection
export async function update(supabase, user, id, body) {
  const values = validateCollection(body);
  await loadOwnCollection(supabase, user, id);
  const { data, error } = await supabase
    .from('collections')
    .update(values)
    .eq('collection_id', id)
    .select('collection_id, name, description, visibility, created_at')
    .single();
  if (error) throw error;
  return data;
}

// Delete my collection (its list of articles goes with it)
export async function remove(supabase, user, id) {
  await loadOwnCollection(supabase, user, id);
  const { error } = await supabase.from('collections').delete().eq('collection_id', id);
  if (error) throw error;
}

// Add a readable article to my collection (at the end, or at a given position)
export async function addArticle(supabase, user, id, body) {
  requireObject(body);
  const errors = {};
  const articleId = integer(errors, 'article_id', body.article_id, { min: 1, required: true });
  let position = integer(errors, 'position', body.position, { min: 0 });
  throwIfErrors(errors);

  await loadOwnCollection(supabase, user, id);
  await requireReadableArticle(supabase, articleId);

  if (position === null) {
    const { data: last, error: lastError } = await supabase
      .from('collection_articles')
      .select('position')
      .eq('collection_id', id)
      .order('position', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (lastError) throw lastError;
    position = last ? last.position + 1 : 0;
  }

  const { data, error } = await supabase
    .from('collection_articles')
    .insert({ collection_id: id, article_id: articleId, position })
    .select('collection_id, article_id, position')
    .single();
  if (error?.code === '23505') throw new HttpError(409, 'Already in this collection.');
  if (error) throw error;
  return data;
}

// Move an article to another position
export async function moveArticle(supabase, user, id, articleId, body) {
  requireObject(body);
  const errors = {};
  const position = integer(errors, 'position', body.position, { min: 0, required: true });
  throwIfErrors(errors);

  await loadOwnCollection(supabase, user, id);
  const { data, error } = await supabase
    .from('collection_articles')
    .update({ position })
    .eq('collection_id', id)
    .eq('article_id', articleId)
    .select('collection_id, article_id, position')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Article not in this collection.');
  return data;
}

// Remove an article from my collection
export async function removeArticle(supabase, user, id, articleId) {
  await loadOwnCollection(supabase, user, id);
  const { error } = await supabase
    .from('collection_articles')
    .delete()
    .eq('collection_id', id)
    .eq('article_id', articleId);
  if (error) throw error;
}