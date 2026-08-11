import type { Song } from '../types';

// Using SoundHelix free demo MP3s for local preview
// Replace url with your real audio source (Deezer preview, S3, etc.)
export const songs: Song[] = [
  { id: '1', title: 'Midnight Static',  artist: 'Nova Wren',                album: 'Afterglow', dur: '3:20', durationSec: 200, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: '2', title: 'Glass Horizon',    artist: 'Coral Drift',              album: 'Tideline',  dur: '3:23', durationSec: 203, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: '3', title: 'Paper Sun',        artist: 'Halen Reyes',              album: 'Low Light', dur: '3:14', durationSec: 194, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { id: '4', title: 'Velvet Static',    artist: 'The Quiet Hours',          album: 'Nocturn',   dur: '2:21', durationSec: 141, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
  { id: '5', title: 'Amber Lanes',      artist: 'Juno Park ft. Reese Cole', album: 'Citrus',    dur: '3:18', durationSec: 198, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
  { id: '6', title: 'Slow Burn',        artist: 'Marlow',                   album: 'Embers',    dur: '4:02', durationSec: 242, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3' },
  { id: '7', title: 'Bright Static',    artist: 'Nova Wren',                album: 'Afterglow', dur: '2:58', durationSec: 178, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3' },
  { id: '8', title: 'Open Water',       artist: 'Coral Drift',              album: 'Tideline',  dur: '3:41', durationSec: 221, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' },
];
