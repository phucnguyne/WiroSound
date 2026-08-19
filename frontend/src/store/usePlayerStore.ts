import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Song, ViewName } from "../types";
import { audioService } from "../services/audio";

interface PlayerState {
  // Navigation
  view: ViewName;
  searchQuery: string;

  // Playback
  nowPlaying: Song | null;
  isPlaying: boolean;
  progress: number;
  currentSec: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;

  // Queue — set when user plays from a section
  queue: Song[];
  queueIndex: number;

  // Library — persisted
  liked: Set<string>;
  likedSongs: Song[];
  recentlyPlayed: Song[]; // last 30, most recent first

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
      audioService.onProgress((pct, currentSec) =>
        set({ progress: pct, currentSec }),
      );
      audioService.onEnd(() => {
        const { repeat, nowPlaying } = get();
        if (repeat && nowPlaying && nowPlaying.url) {
          audioService.play(nowPlaying.url);
          set({ progress: 0, currentSec: 0 });
        } else {
          get().next();
        }
      });

      return {
        view: "home",
        searchQuery: "",
        nowPlaying: null,
        isPlaying: false,
        progress: 0,
        currentSec: 0,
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
          const url = song.url;
          if (url) {
            audioService.play(url);
            audioService.setVolume(get().volume);
          } else {
            audioService.pause(); // Just stop playback for mock songs
          }

          // Add to recently played (dedupe, max 30)
          const recent = [
            song,
            ...get().recentlyPlayed.filter((s) => s.id !== song.id),
          ].slice(0, 30);

          const newQueue = queue ?? get().queue;
          const idx = newQueue.findIndex((s) => s.id === song.id);

          set({
            nowPlaying: song,
            isPlaying: true,
            progress: 0,
            currentSec: 0,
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
            const liked = new Set(s.liked);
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

        isLiked: (id) => {
          const { liked } = get();
          return liked instanceof Set ? liked.has(id) : false;
        },
        toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
        toggleRepeat: () => set((s) => ({ repeat: !s.repeat })),
      };
    },
    {
      name: "sp-player",
      partialize: (s) => ({
        likedSongs: s.likedSongs,
        recentlyPlayed: s.recentlyPlayed,
        volume: s.volume,
        // liked intentionally omitted — Sets don't serialize, and it's
        // fully derivable from likedSongs
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<PlayerState>;
        const likedSongs = persisted.likedSongs ?? currentState.likedSongs;
        return {
          ...currentState,
          ...persisted,
          likedSongs,
          liked: new Set(likedSongs.map((song) => song.id)),
        };
      },
    },
  ),
);
