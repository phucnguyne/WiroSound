import { Router } from 'express';
import songsRouter     from './songs.js';
import playlistsRouter from './playlists.js';
import searchRouter    from './search.js';
import homeRouter      from './home.js';
import authRouter      from './auth.js';
import spotifyRouter   from './spotify.js';

const router = Router();

// ── Local mock data (fallback / dev without Spotify creds) ──
router.use('/songs',     songsRouter);
router.use('/playlists', playlistsRouter);
router.use('/search',    searchRouter);
router.use('/home',      homeRouter);

// ── Spotify OAuth + API proxy ───────────────────────────────
router.use('/auth',    authRouter);
router.use('/spotify', spotifyRouter);

export default router;
