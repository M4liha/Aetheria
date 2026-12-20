import { Router } from 'express';
import * as comments from '../services/comments.js';
import * as reactions from '../services/reactions.js';
import { idFromUrl } from '../utils/validation.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';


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

// GET /api/comments/:id/reactions
router.get('/:id/reactions', optionalAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Comment not found.');
  res.json(await reactions.get(req.supabase, 'comments', id, req.user));
});

// PUT /api/comments/:id/reaction
router.put('/:id/reaction', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Comment not found.');
  res.json(await reactions.set(req.supabase, 'comments', id, req.user, req.body));
});

// DELETE /api/comments/:id/reaction
router.delete('/:id/reaction', requireAuth, async (req, res) => {
  const id = idFromUrl(req.params.id, 'Comment not found.');
  res.json(await reactions.clear(req.supabase, 'comments', id, req.user));
});

export default router;