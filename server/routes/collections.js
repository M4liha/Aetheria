import { Router } from 'express';
import * as collections from '../services/collections.js';
import { idFromUrl } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/collections/mine
router.get('/mine', requireAuth, async (req, res) => {
  res.json(await collections.listMine(req.supabase, req.user));
});

// GET /api/collections/:id
router.get('/:id', async (req, res) => {
  const id = idFromUrl(req.params.id, 'Collection not found.');
  res.json(await collections.getOne(req.supabase, id));
});

// POST /api/collections
router.post('/', requireAuth, async (req, res) => {
  res.status(201).json(await collections.create(req.supabase, req.user, req.body));
});

// PUT /api/collections/:id
router.put('/:id', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Collection not found.');
  res.json(await collections.update(req.supabase, req.user, id, req.body));
});

// DELETE /api/collections/:id
router.delete('/:id', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Collection not found.');
  await collections.remove(req.supabase, req.user, id);
  res.status(204).end();
});

// POST /api/collections/:id/articles
router.post('/:id/articles', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Collection not found.');
  res.status(201).json(await collections.addArticle(req.supabase, req.user, id, req.body));
});

// PUT /api/collections/:id/articles/:articleId
router.put('/:id/articles/:articleId', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Collection not found.');
  const articleId = idFromUrl(req.params.articleId, 'Article not in this collection.');
  res.json(await collections.moveArticle(req.supabase, req.user, id, articleId, req.body));
});

// DELETE /api/collections/:id/articles/:articleId
router.delete('/:id/articles/:articleId', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Collection not found.');
  const articleId = idFromUrl(req.params.articleId, 'Article not in this collection.');
  await collections.removeArticle(req.supabase, req.user, id, articleId);
  res.status(204).end();
});

export default router;