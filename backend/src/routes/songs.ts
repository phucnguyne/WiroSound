import { Router } from 'express';
import axios from 'axios';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { ok, fail } from '../middleware/respond.js';

const router = Router();
const itunes = axios.create({ baseURL: 'https://itunes.apple.com' });

const listQuery = z.object({
  artist: z.string().optional(),
  album:  z.string().optional(),
});

router.get('/', validate('query', listQuery), async (req, res) => {
  const { artist, album } = req.query as unknown as z.infer<typeof listQuery>;
  try {
    const term = artist || album || 'top hits';
    const { data } = await itunes.get('/search', { params: { term, limit: 20, media: 'music', entity: 'song' } });
    ok(res, data.results || []);
  } catch { fail(res, 'ERROR', 'Failed', 502); }
});

router.get('/:id', async (req, res) => {
  try {
    const { data } = await itunes.get('/lookup', { params: { id: req.params.id } });
    ok(res, data.results?.[0] || null);
  } catch { fail(res, 'NOT_FOUND', 'Song not found', 404); }
});

export default router;
