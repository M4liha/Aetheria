import { Router } from 'express';
import * as chapters from '../services/chapters.js';
import { idFromUrl } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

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