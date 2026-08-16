import { Router } from 'express';
import axios from 'axios';
import { ok, fail } from '../middleware/respond.js';

const router = Router();
const itunes = axios.create({ baseURL: 'https://itunes.apple.com' });

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

router.get('/', async (_req, res) => {
  try {
    const { data } = await itunes.get('/search', { params: { term: 'top hits 2025', limit: 15, media: 'music', entity: 'song' } });
    const results = data.results || [];
    
    ok(res, {
      greeting: getGreeting(),
      quickAccess: results.slice(0, 6),
      cardSections: [
        { id: 'featured', title: 'Featured', type: 'song', items: results.slice(0, 10) },
        { id: 'trending', title: 'Trending Tracks', type: 'song', items: results.slice(5, 15) }
      ],
      recentlyPlayed: results.slice(0, 5),
    });
  } catch {
    fail(res, 'ITUNES_ERROR', 'Failed to fetch home data', 502);
  }
});

export default router;
