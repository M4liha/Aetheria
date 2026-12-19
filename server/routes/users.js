import { Router } from 'express';
import * as users from '../services/users.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/users/me
router.get('/me', requireAuth, async (req, res) => {
  res.json(await users.me(req.supabase, req.user));
});

// PUT /api/users/me
router.put('/me', requireAuth, async (req, res) => {
  res.json(await users.updateMe(req.supabase, req.user, req.body));
});

// POST /api/users/me/become-author
router.post('/me/become-author', requireAuth, async (req, res) => {
  res.json(await users.becomeAuthor(req.supabase, req.user));
});

// GET /api/users/:id (must stay last)
router.get('/:id', async (req, res) => {
  res.json(await users.publicProfile(req.supabase, req.params.id));
});

export default router;