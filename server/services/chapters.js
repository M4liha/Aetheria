import { requireReadableArticle } from './articles.js';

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