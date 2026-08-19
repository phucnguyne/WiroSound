import { Router } from 'express';
import homeRouter      from './home.js';
import playlistsRouter from './playlists.js';
import searchRouter    from './search.js';
import songsRouter     from './songs.js';

const router = Router();

router.use('/home',      homeRouter);
router.use('/playlists', playlistsRouter);
router.use('/search',    searchRouter);
router.use('/songs',     songsRouter);

export default router;

