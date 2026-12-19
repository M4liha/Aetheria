import { Router } from 'express';
import * as articles from '../services/articles.js';
import { idFromUrl } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';
import * as chapters from '../services/chapters.js';
import * as comments from '../services/comments.js';

const router = Router();

// GET /api/articles: published, public articles
router.get('/', async (req, res) => {
  res.json(await articles.listPublished(req.supabase, req.query));
});

// GET author's own articles (drafts included)
router.get('/mine', requireAuth, async (req, res) => {
  res.json(await articles.listMine(req.supabase, req.user));
});

// GET /api/articles/:id
router.get('/:id', async (req, res) => {
  const id = idFromUrl(req.params.id, 'Article not found.');
  res.json(await articles.getOne(req.supabase, id));
});

// POST /api/articles
router.post('/', requireAuth, async (req, res) => {
  res.status(201).json(await articles.create(req.supabase, req.user, req.body));
});

// PUT /api/articles/:id
router.put('/:id', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Article not found.');
  res.json(await articles.update(req.supabase, req.user, id, req.body));
});

// DELETE /api/articles/:id
router.delete('/:id', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Article not found.');
  await articles.remove(req.supabase, req.user, id);
  res.status(204).end();
});

// GET /api/articles/:id/chapters
router.get('/:id/chapters', async (req, res) => {
  const id = idFromUrl(req.params.id, 'Article not found.');
  res.json(await chapters.list(req.supabase, id));
});

// POST /api/articles/:id/chapters
router.post('/:id/chapters', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Article not found.');
  res.status(201).json(await chapters.create(req.supabase, req.user, id, req.body));
});

// GET /api/articles/:id/comments
router.get('/:id/comments', async (req, res) => {
  const id = idFromUrl(req.params.id, 'Article not found.');
  res.json(await comments.list(req.supabase, id));
});

// POST /api/articles/:id/comments
router.post('/:id/comments', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Article not found.');
  res.status(201).json(await comments.create(req.supabase, req.user, id, req.body));
});

export default router;