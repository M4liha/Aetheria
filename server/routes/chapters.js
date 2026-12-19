import { Router } from 'express';
import * as chapters from '../services/chapters.js';
import { idFromUrl } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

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

// PUT /api/chapters/:id
router.put('/:id', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Chapter not found.');
  res.json(await chapters.update(req.supabase, req.user, id, req.body));
});

// DELETE /api/chapters/:id
router.delete('/:id', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Chapter not found.');
  await chapters.remove(req.supabase, req.user, id);
  res.status(204).end();
});

export default router;