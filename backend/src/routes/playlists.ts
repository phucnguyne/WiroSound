import { Router } from 'express';
import axios from 'axios';
import { ok, fail } from '../middleware/respond.js';

const router = Router();
const itunes = axios.create({ baseURL: 'https://itunes.apple.com' });

router.get('/', async (_req, res) => {
  try {
    const { data } = await itunes.get('/search', { params: { term: 'top playlists', limit: 10, media: 'music', entity: 'song' } });
    ok(res, data.results || []);
  } catch { fail(res, 'ITUNES_ERROR', 'Failed', 502); }
});

router.get('/:id', async (req, res) => {
  try {
    const { data } = await itunes.get('/lookup', { params: { id: req.params.id, entity: 'song' } });
    ok(res, data);
  } catch { fail(res, 'NOT_FOUND', 'Playlist not found', 404); }
});

export default router;
