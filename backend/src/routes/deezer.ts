import { Router } from 'express';
import axios from 'axios';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { ok, fail } from '../middleware/respond.js';

const router = Router();
const deezer = axios.create({ baseURL: 'https://api.deezer.com' });

// GET /api/deezer/search?q=
const searchQuery = z.object({
  q:     z.string().min(1).max(100),
  limit: z.coerce.number().min(1).max(50).default(20),
});

router.get('/search', validate('query', searchQuery), async (req, res) => {
  const { q, limit } = req.query as z.infer<typeof searchQuery>;
  try {
    const { data } = await deezer.get('/search', { params: { q, limit } });
    ok(res, data);
  } catch { fail(res, 'DEEZER_ERROR', 'Search failed', 502); }
});

// GET /api/deezer/chart
router.get('/chart', async (_req, res) => {
  try {
    const { data } = await deezer.get('/chart');
    ok(res, data);
  } catch { fail(res, 'DEEZER_ERROR', 'Chart failed', 502); }
});

// GET /api/deezer/track/:id
router.get('/track/:id', async (req, res) => {
  try {
    const { data } = await deezer.get(`/track/${req.params.id}`);
    ok(res, data);
  } catch { fail(res, 'DEEZER_ERROR', 'Track not found', 404); }
});

// GET /api/deezer/playlist/:id
router.get('/playlist/:id', async (req, res) => {
  try {
    const { data } = await deezer.get(`/playlist/${req.params.id}`);
    ok(res, data);
  } catch { fail(res, 'DEEZER_ERROR', 'Playlist not found', 404); }
});

// GET /api/deezer/artist/:id/top
router.get('/artist/:id/top', async (req, res) => {
  try {
    const { data } = await deezer.get(`/artist/${req.params.id}/top`, { params: { limit: 10 } });
    ok(res, data);
  } catch { fail(res, 'DEEZER_ERROR', 'Artist not found', 404); }
});

export default router;
