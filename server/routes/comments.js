import { Router } from 'express';
import * as comments from '../services/comments.js';
import { idFromUrl } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// PUT /api/comments/:id
router.put('/:id', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Comment not found.');
  res.json(await comments.update(req.supabase, req.user, id, req.body));
});

// DELETE /api/comments/:id
router.delete('/:id', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Comment not found.');
  await comments.remove(req.supabase, req.user, id);
  res.status(204).end();
});

export default router;