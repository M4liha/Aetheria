import { Router } from 'express';
import * as articles from '../services/articles.js';

const router = Router();

// GET /api/articles: published, public articles
router.get('/', async (req, res) => {
  res.json(await articles.listPublished(req.supabase, req.query));
});

export default router;