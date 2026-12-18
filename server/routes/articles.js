import { Router } from 'express';
import * as articles from '../services/articles.js';
import { idFromUrl } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';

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


export default router;