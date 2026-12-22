import HttpError from '../utils/HttpError.js';
import { requireObject, text, throwIfErrors } from '../utils/validation.js';
import { requireReadableArticle } from './articles.js';

// Comments of a readable article, oldest first, with the writer's username
export async function list(supabase, articleId) {
  await requireReadableArticle(supabase, articleId);
  const { data, error } = await supabase
    .from('comments')
    .select('comment_id, user_id, content, created_at, updated_at, users(username, avatar_url)')
    .eq('article_id', articleId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

// Check the body: content only
function validateComment(body) {
  requireObject(body);
  const errors = {};
  const content = text(errors, 'content', body.content, { min: 1, max: 2000, required: true });
  throwIfErrors(errors);
  return { content };
}

// Comment must exist (404) and be mine (403)
async function loadOwnComment(supabase, user, commentId) {
  const { data: comment, error } = await supabase
    .from('comments')
    .select('comment_id, user_id')
    .eq('comment_id', commentId)
    .maybeSingle();
  if (error) throw error;
  if (!comment) throw new HttpError(404, 'Comment not found.');
  if (comment.user_id !== user.id) throw new HttpError(403, 'This comment is not yours.');
  return comment;
}

// New comment (any logged-in user)
export async function create(supabase, user, articleId, body) {
  const values = validateComment(body);
  await requireReadableArticle(supabase, articleId);
  const { data, error } = await supabase
    .from('comments')
    .insert({ ...values, article_id: articleId, user_id: user.id })
    .select('comment_id, user_id, content, created_at, updated_at')
    .single();
  if (error) throw error;
  return data;
}

// Edit my comment
export async function update(supabase, user, commentId, body) {
  const values = validateComment(body);
  await loadOwnComment(supabase, user, commentId);
  const { data, error } = await supabase
    .from('comments')
    .update(values)
    .eq('comment_id', commentId)
    .select('comment_id, user_id, content, created_at, updated_at')
    .single();
  if (error) throw error;
  return data;
}

// Delete my comment
export async function remove(supabase, user, commentId) {
  await loadOwnComment(supabase, user, commentId);
  const { error } = await supabase.from('comments').delete().eq('comment_id', commentId);
  if (error) throw error;
}