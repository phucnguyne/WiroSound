import { Router } from 'express';
import axios from 'axios';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { ok, fail } from '../middleware/respond.js';

const router = Router();
const itunes = axios.create({ baseURL: 'https://itunes.apple.com' });

// GET /api/deezer/search?q=
const searchQuery = z.object({
  q:     z.string().min(1).max(100),
  limit: z.coerce.number().min(1).max(50).default(20),
});

router.get('/search', validate('query', searchQuery), async (req, res) => {
  const { q, limit } = req.query as unknown as z.infer<typeof searchQuery>;
  try {
    const { data } = await itunes.get('/search', { params: { term: q, limit, media: 'music', entity: 'song' } });
    ok(res, data);
  } catch { fail(res, 'ITUNES_ERROR', 'Search failed', 502); }
});

// GET /api/deezer/chart
router.get('/chart', async (_req, res) => {
  try {
    const { data } = await itunes.get('/search', { params: { term: 'pop hits', limit: 20, media: 'music', entity: 'song' } });
    ok(res, data);
  } catch { fail(res, 'ITUNES_ERROR', 'Chart failed', 502); }
});

// GET /api/deezer/track/:id
router.get('/track/:id', async (req, res) => {
  try {
    const { data } = await itunes.get('/lookup', { params: { id: req.params.id } });
    ok(res, data);
  } catch { fail(res, 'ITUNES_ERROR', 'Track not found', 404); }
});

// GET /api/deezer/playlist/:id
router.get('/playlist/:id', async (req, res) => {
  try {
    const { data } = await itunes.get('/lookup', { params: { id: req.params.id, entity: 'song' } });
    ok(res, data);
  } catch { fail(res, 'ITUNES_ERROR', 'Playlist not found', 404); }
});

// GET /api/deezer/artist/:id/top
router.get('/artist/:id/top', async (req, res) => {
  try {
    const { data } = await itunes.get('/lookup', { params: { id: req.params.id, entity: 'song', limit: 10 } });
    ok(res, data);
  } catch { fail(res, 'ITUNES_ERROR', 'Artist not found', 404); }
});

export default router;
