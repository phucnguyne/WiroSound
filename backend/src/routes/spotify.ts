import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import axios, { AxiosError } from 'axios';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { fail } from '../middleware/respond.js';

const router = Router();

// ── Auth middleware: extract Bearer token from request ──────
function requireToken(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    fail(res, 'UNAUTHORIZED', 'Missing Spotify access token', 401);
    return;
  }
  next();
}

// ── Spotify API client factory ──────────────────────────────
function spotify(req: Request) {
  const token = req.headers.authorization!.replace('Bearer ', '');
  return axios.create({
    baseURL: 'https://api.spotify.com/v1',
    headers: { Authorization: `Bearer ${token}` },
  });
}

// ── Error proxy helper ──────────────────────────────────────
function proxyError(err: unknown, res: Response): void {
  if (err instanceof AxiosError) {
    const status  = err.response?.status  ?? 502;
    const message = err.response?.data?.error?.message ?? err.message;
    // Log full error để debug
    console.error('[spotify error]', status, JSON.stringify(err.response?.data));
    fail(res, 'SPOTIFY_ERROR', message, status);
    return;
  }
  fail(res, 'INTERNAL_ERROR', 'Unexpected error', 500);
}

router.use(requireToken);

// ── GET /api/spotify/me ─────────────────────────────────────
router.get('/me', async (req, res) => {
  try {
    const { data } = await spotify(req).get('/me');
    res.json({ success: true, data });
  } catch (err) { proxyError(err, res); }
});

// ── GET /api/spotify/search?q=&type=track,playlist ─────────
const searchQuery = z.object({
  q:     z.string().min(1).max(100),
  type:  z.string().default('track,playlist'),
  limit: z.coerce.number().min(1).max(50).default(20),
});

router.get('/search', validate('query', searchQuery), async (req, res) => {
  const { q, type, limit } = req.query as unknown as z.infer<typeof searchQuery>;
  try {
    const { data } = await spotify(req).get('/search', { params: { q, type, limit } });
    res.json({ success: true, data });
  } catch (err) { proxyError(err, res); }
});

// ── GET /api/spotify/featured ───────────────────────────────
router.get('/featured', async (req, res) => {
  try {
    const { data } = await spotify(req).get('/browse/featured-playlists', {
      params: { limit: 10 },
    });
    res.json({ success: true, data });
  } catch (err) { proxyError(err, res); }
});

// ── GET /api/spotify/new-releases ──────────────────────────
router.get('/new-releases', async (req, res) => {
  try {
    const { data } = await spotify(req).get('/browse/new-releases', { params: { limit: 10 } });
    res.json({ success: true, data });
  } catch (err) { proxyError(err, res); }
});

// ── GET /api/spotify/playlists ──────────────────────────────
// Current user's playlists
router.get('/playlists', async (req, res) => {
  try {
    const { data } = await spotify(req).get('/me/playlists', { params: { limit: 20 } });
    res.json({ success: true, data });
  } catch (err) { proxyError(err, res); }
});

// ── GET /api/spotify/playlists/:id/tracks ──────────────────
router.get('/playlists/:id/tracks', async (req, res) => {
  try {
    const { data } = await spotify(req).get(`/playlists/${req.params.id}/tracks`, {
      params: { limit: 50, fields: 'items(track(id,name,artists,album,duration_ms,preview_url))' },
    });
    res.json({ success: true, data });
  } catch (err) { proxyError(err, res); }
});

// ── GET /api/spotify/tracks/:id ────────────────────────────
router.get('/tracks/:id', async (req, res) => {
  try {
    const { data } = await spotify(req).get(`/tracks/${req.params.id}`);
    res.json({ success: true, data });
  } catch (err) { proxyError(err, res); }
});

// ── GET /api/spotify/recommendations ───────────────────────
const recQuery = z.object({
  seed_tracks:  z.string().optional(),
  seed_artists: z.string().optional(),
  seed_genres:  z.string().optional(),
  limit:        z.coerce.number().min(1).max(50).default(20),
});

router.get('/recommendations', validate('query', recQuery), async (req, res) => {
  try {
    const { data } = await spotify(req).get('/recommendations', { params: req.query });
    res.json({ success: true, data });
  } catch (err) { proxyError(err, res); }
});

// ── GET /api/spotify/liked-tracks ──────────────────────────
router.get('/liked-tracks', async (req, res) => {
  try {
    const { data } = await spotify(req).get('/me/tracks', { params: { limit: 50 } });
    res.json({ success: true, data });
  } catch (err) { proxyError(err, res); }
});

export default router;
