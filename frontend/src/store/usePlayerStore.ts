import { create } from 'zustand';
import type { Song, ViewName } from '../types';
import { songs } from '../data/songs';
import { audioService } from '../services/audio';

interface PlayerState {
  view: ViewName;
  searchQuery: string;
  nowPlaying: Song;
  isPlaying: boolean;
  progress: number;
  currentSec: number;
  volume: number;
  liked: Set<string>;
  shuffle: boolean;
  repeat: boolean;

  setView: (view: ViewName) => void;
  setSearchQuery: (q: string) => void;
  playSong: (song: Song | string) => void; // accepts full Song (Spotify) or local id
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seekTo: (pct: number) => void;
  setVolume: (pct: number) => void;
  toggleLike: (id: string) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => {
  audioService.onProgress((pct, currentSec) => set({ progress: pct, currentSec }));

  audioService.onEnd(() => {
    const { repeat } = get();
    if (repeat) {
      audioService.play(get().nowPlaying.url);
      set({ progress: 0, currentSec: 0 });
    } else {
      get().next();
    }
  });

  return {
    view: 'home',
    searchQuery: '',
    nowPlaying: songs[0],
    isPlaying: false,
    progress: 0,
    currentSec: 0,
    volume: 70,
    liked: new Set(['1']),
    shuffle: false,
    repeat: false,

    setView: (view) => set({ view }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),

    // Accept either a full Song object (from Spotify) or a local song id (string)
    playSong: (input) => {
      const song: Song =
        typeof input === 'string'
          ? (songs.find((s) => s.id === input) ?? songs[0])
          : input;
      audioService.play(song.url);
      set({ nowPlaying: song, progress: 0, currentSec: 0, isPlaying: true });
    },

    togglePlay: () => {
      const { isPlaying } = get();
      isPlaying ? audioService.pause() : audioService.resume();
      set({ isPlaying: !isPlaying });
    },

    next: () => {
      const { nowPlaying, shuffle } = get();
      const idx = songs.findIndex((s) => s.id === nowPlaying.id);
      if (idx === -1) return; // Spotify track — can't auto-next local list
      const nextIdx = shuffle ? Math.floor(Math.random() * songs.length) : (idx + 1) % songs.length;
      const song = songs[nextIdx];
      audioService.play(song.url);
      set({ nowPlaying: song, progress: 0, currentSec: 0, isPlaying: true });
    },

    prev: () => {
      const { nowPlaying, currentSec } = get();
      if (currentSec > 3) {
        audioService.seek(0);
        set({ progress: 0, currentSec: 0 });
        return;
      }
      const idx = songs.findIndex((s) => s.id === nowPlaying.id);
      if (idx === -1) return;
      const prevIdx = (idx - 1 + songs.length) % songs.length;
      const song = songs[prevIdx];
      audioService.play(song.url);
      set({ nowPlaying: song, progress: 0, currentSec: 0, isPlaying: true });
    },

    seekTo: (pct) => {
      audioService.seek(pct);
      set({ progress: Math.min(100, Math.max(0, pct)) });
    },

    setVolume: (pct) => {
      audioService.setVolume(pct);
      set({ volume: Math.min(100, Math.max(0, pct)) });
    },

    toggleLike: (id) =>
      set((s) => {
        const liked = new Set(s.liked);
        liked.has(id) ? liked.delete(id) : liked.add(id);
        return { liked };
      }),

    toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
    toggleRepeat:  () => set((s) => ({ repeat:  !s.repeat  })),
  };
});
