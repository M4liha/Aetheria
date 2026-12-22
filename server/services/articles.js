import HttpError from '../utils/HttpError.js';
import { requireObject, text, oneOf, textList, imageUrl ,throwIfErrors } from '../utils/validation.js';

// Published, public articles (newest first)
export async function listPublished(supabase, query) {
  let request = supabase
  .from('articles')
  .select('article_id, title, description, tags, created_at, author_id, cover_url, chapters(count)')
  .eq('status', 'published')
  .eq('visibility', 'public');

if (query.tag) request = request.contains('tags', [query.tag]);
if (query.q) request = request.ilike('title', `%${query.q}%`);

const { data, error } = await request.order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

// One article + its assets and references (404 if hidden or missing)
export async function getOne(supabase, id) {
  const { data: article, error } = await supabase
    .from('articles')
    .select('*, authors(user_id, users(username, avatar_url))')
    .eq('article_id', id)
    .maybeSingle();
  if (error) throw error;
  if (!article) throw new HttpError(404, 'Article not found.');

  const { data: assets, error: assetsError } = await supabase
    .from('assets').select('*').eq('article_id', id);
  if (assetsError) throw assetsError;

  const { data: refs, error: refsError } = await supabase
    .from('article_refs').select('*').eq('article_id', id);
  if (refsError) throw refsError;

  return { ...article, assets, refs };
}

// Author's own articles, drafts included ([] for readers)
export async function listMine(supabase, user) {
  const authorId = await myAuthorId(supabase, user);
  if (!authorId) return [];

  const { data, error } = await supabase
    .from('articles')
    .select('article_id, title, description, tags, created_at, status, visibility, cover_url')
    .eq('author_id', authorId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

// author_id of the logged-in user (null for readers)
export async function myAuthorId(supabase, user) {
  const { data, error } = await supabase
    .from('authors')
    .select('author_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) throw error;
  return data ? data.author_id : null;
}

// Article must exist (404) and be 'mine' (403)
export async function loadOwnArticle(supabase, user, id) {
  const { data: article, error } = await supabase
    .from('articles')
    .select('article_id, author_id')
    .eq('article_id', id)
    .maybeSingle();
  if (error) throw error;
  if (!article) throw new HttpError(404, 'Article not found.');

  const authorId = await myAuthorId(supabase, user);
  if (article.author_id !== authorId) {
    throw new HttpError(403, 'This article is not yours.');
  }
  return article;
}

// Article must be readable by this user (404 otherwise)
export async function requireReadableArticle(supabase, id) {
  const { data: article, error } = await supabase
    .from('articles')
    .select('article_id')
    .eq('article_id', id)
    .maybeSingle();
  if (error) throw error;
  if (!article) throw new HttpError(404, 'Article not found.');
}

// Check the body, return clean values (or one 422)
function validateArticle(body) {
  requireObject(body);
  const errors = {};
  const values = {
    title: text(errors, 'title', body.title, { min: 1, max: 200, required: true }),
    description: text(errors, 'description', body.description, { max: 500 }),
    status: oneOf(errors, 'status', body.status, ['draft', 'published', 'archived']),
    visibility: oneOf(errors, 'visibility', body.visibility, ['public', 'unlisted', 'private']),
    tags: textList(errors, 'tags', body.tags, { maxItems: 10, maxLength: 30 }),
  };
  if ('cover_url' in body) values.cover_url = imageUrl(errors, 'cover_url', body.cover_url);
  throwIfErrors(errors);
  return values;
}

// New article (writers only)
export async function create(supabase, user, body) {
  const values = validateArticle(body);
  const authorId = await myAuthorId(supabase, user);
  if (!authorId) throw new HttpError(403, 'Only writers can create articles.');

  const { data, error } = await supabase
    .from('articles')
    .insert({ ...values, author_id: authorId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Edit an author's article (writer of the article only)
export async function update(supabase, user, id, body) {
  const values = validateArticle(body);
  await loadOwnArticle(supabase, user, id);

  const { data, error } = await supabase
    .from('articles')
    .update(values)
    .eq('article_id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Delete an author's article (writer of the article only)
export async function remove(supabase, user, id) {
  await loadOwnArticle(supabase, user, id);
  const { error } = await supabase
    .from('articles')
    .delete()
    .eq('article_id', id);
  if (error) throw error;
}

