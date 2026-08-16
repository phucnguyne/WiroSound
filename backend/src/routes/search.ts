import { Router } from 'express';
import axios from 'axios';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { ok, fail } from '../middleware/respond.js';

const router = Router();
const itunes = axios.create({ baseURL: 'https://itunes.apple.com' });

const searchQuery = z.object({
  q: z.string().min(1, 'Query must not be empty').max(100),
});

router.get('/', validate('query', searchQuery), async (req, res) => {
  const { q } = req.query as unknown as z.infer<typeof searchQuery>;
  try {
    const { data } = await itunes.get('/search', { params: { term: q, limit: 20, media: 'music', entity: 'song' } });
    ok(res, {
      songs: data.results || [],
      playlists: [] // iTunes doesn't have great playlist search, return empty array for now
    });
  } catch { fail(res, 'SEARCH_ERROR', 'Search failed', 502); }
});

export default router;
