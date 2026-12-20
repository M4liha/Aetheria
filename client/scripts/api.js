import { supabase } from './supabase.js';

// Every call to the API: adds the token, turns errors into { status, message, fields }
async function request(method, path, body) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw { status: res.status, message: json.error ?? 'Something went wrong.', fields: json.errors ?? {} };
  }
  return json;
}

// ?q=...&tag=... without empty values
function query(params) {
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value));
  const text = new URLSearchParams(clean).toString();
  return text ? `?${text}` : '';
}

// Articles
export const getArticles = (params = {}) => request('GET', `/articles${query(params)}`);
export const getMyArticles = () => request('GET', '/articles/mine');
export const getArticle = (id) => request('GET', `/articles/${id}`);
export const createArticle = (data) => request('POST', '/articles', data);
export const updateArticle = (id, data) => request('PUT', `/articles/${id}`, data);
export const deleteArticle = (id) => request('DELETE', `/articles/${id}`);

// Chapters
export const getChapters = (articleId) => request('GET', `/articles/${articleId}/chapters`);
export const createChapter = (articleId, data) => request('POST', `/articles/${articleId}/chapters`, data);
export const updateChapter = (id, data) => request('PUT', `/chapters/${id}`, data);
export const deleteChapter = (id) => request('DELETE', `/chapters/${id}`);

// Comments
export const getComments = (articleId) => request('GET', `/articles/${articleId}/comments`);
export const addComment = (articleId, content) => request('POST', `/articles/${articleId}/comments`, { content });
export const updateComment = (id, content) => request('PUT', `/comments/${id}`, { content });
export const deleteComment = (id) => request('DELETE', `/comments/${id}`);

// Reactions (kind = 'articles' or 'comments')
export const getReactions = (kind, id) => request('GET', `/${kind}/${id}/reactions`);
export const setReaction = (kind, id, type) => request('PUT', `/${kind}/${id}/reaction`, { reaction_type: type });
export const clearReaction = (kind, id) => request('DELETE', `/${kind}/${id}/reaction`);

// Users
export const getMe = () => request('GET', '/users/me');
export const updateMe = (data) => request('PUT', '/users/me', data);
export const becomeAuthor = () => request('POST', '/users/me/become-author');
export const getWriter = (id) => request('GET', `/users/${id}`);

// Collections
export const getMyCollections = () => request('GET', '/collections/mine');
export const getCollection = (id) => request('GET', `/collections/${id}`);
export const createCollection = (data) => request('POST', '/collections', data);
export const updateCollection = (id, data) => request('PUT', `/collections/${id}`, data);
export const deleteCollection = (id) => request('DELETE', `/collections/${id}`);
export const addToCollection = (id, articleId) => request('POST', `/collections/${id}/articles`, { article_id: articleId });
export const moveInCollection = (id, articleId, position) => request('PUT', `/collections/${id}/articles/${articleId}`, { position });
export const removeFromCollection = (id, articleId) => request('DELETE', `/collections/${id}/articles/${articleId}`);