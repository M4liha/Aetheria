import { requireReadableArticle, loadOwnArticle } from './articles.js';
import { requireObject, text, integer, throwIfErrors} from '../utils/validation.js';
import HttpError from '../utils/HttpError.js';

// Chapters of a readable article, in order
export async function list(supabase, articleId) {
  await requireReadableArticle(supabase, articleId);
  const { data, error } = await supabase
    .from('chapters')
    .select('chapter_id, number, chapter_title, content, created_at')
    .eq('article_id', articleId)
    .order('number', { ascending: true });
  if (error) throw error;
  return data;
}

// Check the body: number, title, HTML from CKEditor
function validateChapter(body) {
  requireObject(body);
  const errors = {};
  const number = integer(errors, 'number', body.number, { min: 1, required: true });
  const chapterTitle = text(errors, 'chapter_title', body.chapter_title, { min: 1, max: 200, required: true });
  const html = text(errors, 'content', body.content, { min: 1, max: 200000, required: true });
  throwIfErrors(errors);
  return { number, chapter_title: chapterTitle, content: { html } };
}


// Same number twice in one article (Supabase code 23505) → 409 on the "number" field
function numberTaken(error) {
  if (error.code === '23505') {
    throw new HttpError(409, 'Chapter number already used.', { number: 'This number is already used in this article.' });
  }
  throw error;
}

// New chapter (article's author only)
export async function create(supabase, user, articleId, body) {
  const values = validateChapter(body);
  await loadOwnArticle(supabase, user, articleId);
  const { data, error } = await supabase
    .from('chapters')
    .insert({ article_id: articleId, ...values })
    .select('chapter_id, number, chapter_title, content, created_at')
    .single();
  if (error) numberTaken(error);
  return data;
}

// Chapter must exist (404) and belong to my article (403)
async function loadOwnChapter(supabase, user, chapterId) {
  const { data: chapter, error } = await supabase
    .from('chapters')
    .select('chapter_id, article_id')
    .eq('chapter_id', chapterId)
    .maybeSingle();
  if (error) throw error;
  if (!chapter) throw new HttpError(404, 'Chapter not found.');
  await loadOwnArticle(supabase, user, chapter.article_id);
  return chapter;
}

// Edit a chapter (article's author only)
export async function update(supabase, user, chapterId, body) {
  const values = validateChapter(body);
  await loadOwnChapter(supabase, user, chapterId);
  const { data, error } = await supabase
    .from('chapters')
    .update(values)
    .eq('chapter_id', chapterId)
    .select('chapter_id, number, chapter_title, content, created_at')
    .single();
  if (error) numberTaken(error);
  return data;
}

// Delete a chapter (article's author only)
export async function remove(supabase, user, chapterId) {
  await loadOwnChapter(supabase, user, chapterId);
  const { error } = await supabase
    .from('chapters')
    .delete()
    .eq('chapter_id', chapterId);
  if (error) throw error;
}