import HttpError from '../utils/HttpError.js';
import { requireObject, oneOf, throwIfErrors } from '../utils/validation.js';
import { requireReadableArticle } from './articles.js';

const TYPES = ['like', 'love', 'amazing', 'sad', 'hurt', 'cry'];

// One table per kind of target
const TARGETS = {
  articles: { table: 'reactions', key: 'article_id' },
  comments: { table: 'comment_reactions', key: 'comment_id' },
};

// Target must exist and be readable (404)
async function requireTarget(supabase, kind, id) {
  if (kind === 'articles') return requireReadableArticle(supabase, id);
  const { data, error } = await supabase
    .from('comments').select('comment_id').eq('comment_id', id).maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Comment not found.');
}

// Count of each reaction + mine
async function summary(supabase, kind, id, user) {
  const { table, key } = TARGETS[kind];
  const { data, error } = await supabase.from(table).select('user_id, reaction_type').eq(key, id);
  if (error) throw error;

  const counts = {};
  for (const type of TYPES) counts[type] = 0;
  let mine = null;
  for (const row of data) {
    counts[row.reaction_type]++;
    if (user && row.user_id === user.id) mine = row.reaction_type;
  }
  return { counts, mine };
}

// GET reactions
export async function get(supabase, kind, id, user) {
  await requireTarget(supabase, kind, id);
  return summary(supabase, kind, id, user);
}

// PUT my reaction (adds or replaces)
export async function set(supabase, kind, id, user, body) {
  requireObject(body);
  const errors = {};
  const type = oneOf(errors, 'reaction_type', body.reaction_type, TYPES, { required: true });
  throwIfErrors(errors);
  await requireTarget(supabase, kind, id);

  const { table, key } = TARGETS[kind];
  const { error } = await supabase
    .from(table)
    .upsert({ [key]: id, user_id: user.id, reaction_type: type }, { onConflict: `${key},user_id` });
  if (error) throw error;
  return summary(supabase, kind, id, user);
}

// DELETE my reaction
export async function clear(supabase, kind, id, user) {
  await requireTarget(supabase, kind, id);
  const { table, key } = TARGETS[kind];
  const { error } = await supabase.from(table).delete().eq(key, id).eq('user_id', user.id);
  if (error) throw error;
  return summary(supabase, kind, id, user);
}