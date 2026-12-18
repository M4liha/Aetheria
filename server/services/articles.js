import HttpError from '../utils/HttpError.js';

// Published, public articles (newest first)
export async function listPublished(supabase, query) {
  const { data, error } = await supabase
    .from('articles')
    .select('article_id, title, description, tags, created_at, author_id')
    .eq('status', 'published')
    .eq('visibility', 'public')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

// One article + its assets and references (404 if hidden or missing)
export async function getOne(supabase, id) {
  const { data: article, error } = await supabase
    .from('articles')
    .select('*')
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