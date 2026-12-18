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