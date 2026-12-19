import { requireReadableArticle, loadOwnArticle } from './articles.js';
import { requireObject, text, integer, throwIfErrors} from '../utils/validation.js';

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

// New chapter (article's author only)
export async function create(supabase, user, articleId, body) {
  const values = validateChapter(body);
  await loadOwnArticle(supabase, user, articleId);
  const { data, error } = await supabase
    .from('chapters')
    .insert({ article_id: articleId, ...values })
    .select('chapter_id, number, chapter_title, content, created_at')
    .single();
  if (error) throw error;
  return data;
}