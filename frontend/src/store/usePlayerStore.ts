import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Song, ViewName } from '../types';
import { audioService } from '../services/audio';

function toLikedSet(value: unknown): Set<string> {
  if (value instanceof Set) return value as Set<string>;
  if (Array.isArray(value)) return new Set(value.filter((item): item is string => typeof item === 'string'));
  if (value && typeof value === 'object') {
    const entries = Object.values(value as Record<string, unknown>);
    return new Set(entries.filter((item): item is string => typeof item === 'string'));
  }
  return new Set();
}

interface PlayerState {
  // Navigation
  view: ViewName;
  searchQuery: string;

  // Playback
  nowPlaying: Song | null;
  isPlaying: boolean;
  progress: number;
  currentSec: number;
  durationSec: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;

  // Queue — set when user plays from a section
  queue: Song[];
  queueIndex: number;

  // Library — persisted
  liked: Set<string>;
  likedSongs: Song[];
  recentlyPlayed: Song[];   // last 30, most recent first

  // Actions
  setView: (v: ViewName) => void;
  setSearchQuery: (q: string) => void;

  playSong: (song: Song, queue?: Song[]) => void;
  playQueue: (songs: Song[], startIndex?: number) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seekTo: (pct: number) => void;
  setVolume: (pct: number) => void;

  toggleLike: (song: Song) => void;
  isLiked: (id: string) => boolean;

  toggleShuffle: () => void;
  toggleRepeat: () => void;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => {
      // Wire Howler callbacks once
      audioService.onProgress((pct, currentSec) => set({ progress: pct, currentSec }));
      audioService.onDuration((durationSec) => set({ durationSec }));
      audioService.onEnd(() => {
        const { repeat, nowPlaying } = get();
        if (repeat && nowPlaying) {
          audioService.play(nowPlaying.url);
          set({ progress: 0, currentSec: 0 });
        } else {
          get().next();
        }
      });

      return {
        view: 'home',
        searchQuery: '',
        nowPlaying: null,
        isPlaying: false,
        progress: 0,
        currentSec: 0,
        durationSec: 0,
        volume: 70,
        shuffle: false,
        repeat: false,
        queue: [],
        queueIndex: -1,
        liked: new Set(),
        likedSongs: [],
        recentlyPlayed: [],

        setView: (view) => set({ view }),
        setSearchQuery: (searchQuery) => set({ searchQuery }),

        playSong: (song, queue) => {
          if (!song.url) return;
          audioService.play(song.url);
          audioService.setVolume(get().volume);

          // Add to recently played (dedupe, max 30)
          const recent = [song, ...get().recentlyPlayed.filter((s) => s.id !== song.id)].slice(0, 30);

          const newQueue = queue ?? get().queue;
          const idx = newQueue.findIndex((s) => s.id === song.id);

          set({
            nowPlaying: song,
            isPlaying: true,
            progress: 0,
            currentSec: 0,
            durationSec: song.durationSec,
            queue: newQueue,
            queueIndex: idx >= 0 ? idx : get().queueIndex,
            recentlyPlayed: recent,
          });
        },

        playQueue: (songs, startIndex = 0) => {
          const song = songs[startIndex];
          if (!song) return;
          get().playSong(song, songs);
          set({ queue: songs, queueIndex: startIndex });
        },

        togglePlay: () => {
          const { isPlaying } = get();
          isPlaying ? audioService.pause() : audioService.resume();
          set({ isPlaying: !isPlaying });
        },

        next: () => {
          const { queue, queueIndex, shuffle } = get();
          if (!queue.length) return;
          let nextIdx: number;
          if (shuffle) {
            nextIdx = Math.floor(Math.random() * queue.length);
          } else {
            nextIdx = (queueIndex + 1) % queue.length;
          }
          const song = queue[nextIdx];
          if (song) get().playSong(song, queue);
          set({ queueIndex: nextIdx });
        },

        prev: () => {
          const { queue, queueIndex, currentSec } = get();
          if (currentSec > 3) {
            audioService.seek(0);
            set({ progress: 0, currentSec: 0 });
            return;
          }
          if (!queue.length) return;
          const prevIdx = (queueIndex - 1 + queue.length) % queue.length;
          const song = queue[prevIdx];
          if (song) get().playSong(song, queue);
          set({ queueIndex: prevIdx });
        },

        seekTo: (pct) => {
          audioService.seek(pct);
          set({ progress: Math.min(100, Math.max(0, pct)) });
        },

        setVolume: (pct) => {
          audioService.setVolume(pct);
          set({ volume: Math.min(100, Math.max(0, pct)) });
        },

        toggleLike: (song) =>
          set((s) => {
            const liked = toLikedSet(s.liked);
            let likedSongs = [...s.likedSongs];
            if (liked.has(song.id)) {
              liked.delete(song.id);
              likedSongs = likedSongs.filter((x) => x.id !== song.id);
            } else {
              liked.add(song.id);
              likedSongs = [song, ...likedSongs];
            }
            return { liked, likedSongs };
          }),

        isLiked: (id) => toLikedSet(get().liked).has(id),

        toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
        toggleRepeat:  () => set((s) => ({ repeat:  !s.repeat  })),
      };
    },
    {
      name: 'sp-player',
      // Only persist library data, not playback state
      partialize: (s) => ({
        liked: s.liked,
        likedSongs: s.likedSongs,
        recentlyPlayed: s.recentlyPlayed,
        volume: s.volume,
      }),
      // Set doesn't serialize — handle manually
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.liked = toLikedSet(state.liked);
        }
      },
    },
  ),
);
