import { Router } from 'express';
import axios from 'axios';
import { config } from '../config.js';
import { ok, fail } from '../middleware/respond.js';

const router = Router();

const SPOTIFY_SCOPES = [
  'user-read-private',
  'user-read-email',
  'user-library-read',
  'playlist-read-private',
  'streaming',              // Web Playback SDK (Premium)
  'user-read-playback-state',
  'user-modify-playback-state',
].join(' ');

// ── GET /api/auth/login ─────────────────────────────────────
// Redirect browser to Spotify OAuth consent screen
router.get('/login', (_req, res) => {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id:     config.SPOTIFY_CLIENT_ID,
    scope:         SPOTIFY_SCOPES,
    redirect_uri:  config.SPOTIFY_REDIRECT_URI,
  });
  res.redirect(`https://accounts.spotify.com/authorize?${params}`);
});

// ── GET /api/auth/callback ──────────────────────────────────
// Spotify redirects here after user grants permission
router.get('/callback', async (req, res) => {
  const { code, error } = req.query as Record<string, string>;

  if (error || !code) {
    res.redirect(`${config.FRONTEND_URL}?auth_error=${error ?? 'missing_code'}`);
    return;
  }

  try {
    const credentials = Buffer.from(
      `${config.SPOTIFY_CLIENT_ID}:${config.SPOTIFY_CLIENT_SECRET}`,
    ).toString('base64');

    const tokenRes = await axios.post<{
      access_token: string;
      refresh_token: string;
      expires_in: number;
    }>(
      'https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type:   'authorization_code',
        code,
        redirect_uri: config.SPOTIFY_REDIRECT_URI,
      }),
      {
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    const { access_token, refresh_token, expires_in } = tokenRes.data;

    // Pass tokens back to frontend via URL params (simple, no session needed)
    const params = new URLSearchParams({ access_token, refresh_token, expires_in: String(expires_in) });
    res.redirect(`${config.FRONTEND_URL}?${params}`);
  } catch (err) {
    console.error('[auth/callback]', err);
    res.redirect(`${config.FRONTEND_URL}?auth_error=token_exchange_failed`);
  }
});

// ── POST /api/auth/refresh ──────────────────────────────────
// Frontend calls this when access_token expires (every ~1 hour)
router.post('/refresh', async (req, res) => {
  const { refresh_token } = req.body as { refresh_token?: string };

  if (!refresh_token) {
    fail(res, 'MISSING_PARAM', 'refresh_token is required', 400);
    return;
  }

  try {
    const credentials = Buffer.from(
      `${config.SPOTIFY_CLIENT_ID}:${config.SPOTIFY_CLIENT_SECRET}`,
    ).toString('base64');

    const tokenRes = await axios.post<{
      access_token: string;
      expires_in: number;
    }>(
      'https://accounts.spotify.com/api/token',
      new URLSearchParams({ grant_type: 'refresh_token', refresh_token }),
      {
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    ok(res, {
      access_token: tokenRes.data.access_token,
      expires_in:   tokenRes.data.expires_in,
    });
  } catch {
    fail(res, 'REFRESH_FAILED', 'Could not refresh token', 401);
  }
});

export default router;
