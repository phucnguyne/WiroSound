import { describe, it, expect, vi, beforeEach } from 'vitest';

// audioService (and howler underneath) touches real browser audio APIs that
// don't exist in jsdom, so we stub it at the module boundary the store uses.
vi.mock('../services/audio', () => {
  return {
    audioService: {
      play: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      seek: vi.fn(),
      setVolume: vi.fn(),
      onProgress: vi.fn(),
      onDuration: vi.fn(),
      onEnd: vi.fn(),
    },
  };
});

const song1 = {
  id: '1',
  title: 'Song One',
  artist: 'Artist A',
  album: 'Album A',
  dur: '0:30',
  durationSec: 30,
  url: 'https://example.com/1.mp3',
};

const song2 = {
  id: '2',
  title: 'Song Two',
  artist: 'Artist B',
  album: 'Album B',
  dur: '0:30',
  durationSec: 30,
  url: 'https://example.com/2.mp3',
};

const song3 = {
  id: '3',
  title: 'Song Three',
  artist: 'Artist C',
  album: 'Album C',
  dur: '0:30',
  durationSec: 30,
  url: 'https://example.com/3.mp3',
};

describe('usePlayerStore', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    // Reset to a clean slate before every test (zustand store persists across tests otherwise).
    const { usePlayerStore } = await import('../store/usePlayerStore');
    usePlayerStore.setState({
      view: 'home',
      searchQuery: '',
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
    });
  });

  it('plays a song and marks it as now playing', async () => {
    const { usePlayerStore } = await import('../store/usePlayerStore');
    const { audioService } = await import('../services/audio');

    usePlayerStore.getState().playSong(song1);

    const state = usePlayerStore.getState();
    expect(state.nowPlaying?.id).toBe('1');
    expect(state.isPlaying).toBe(true);
    expect(audioService.play).toHaveBeenCalledWith(song1.url);
  });

  it('does nothing when playing a song with no preview url', async () => {
    const { usePlayerStore } = await import('../store/usePlayerStore');
    const { audioService } = await import('../services/audio');

    usePlayerStore.getState().playSong({ ...song1, url: '' });

    expect(usePlayerStore.getState().nowPlaying).toBeNull();
    expect(audioService.play).not.toHaveBeenCalled();
  });

  it('adds played songs to recently played, most-recent first, deduped', async () => {
    const { usePlayerStore } = await import('../store/usePlayerStore');

    usePlayerStore.getState().playSong(song1);
    usePlayerStore.getState().playSong(song2);
    usePlayerStore.getState().playSong(song1); // replay song1

    const { recentlyPlayed } = usePlayerStore.getState();
    expect(recentlyPlayed.map((s) => s.id)).toEqual(['1', '2']);
  });

  it('toggles play/pause', async () => {
    const { usePlayerStore } = await import('../store/usePlayerStore');
    const { audioService } = await import('../services/audio');

    usePlayerStore.getState().playSong(song1);
    expect(usePlayerStore.getState().isPlaying).toBe(true);

    usePlayerStore.getState().togglePlay();
    expect(usePlayerStore.getState().isPlaying).toBe(false);
    expect(audioService.pause).toHaveBeenCalled();

    usePlayerStore.getState().togglePlay();
    expect(usePlayerStore.getState().isPlaying).toBe(true);
    expect(audioService.resume).toHaveBeenCalled();
  });

  it('advances to the next song in the queue, wrapping around', async () => {
    const { usePlayerStore } = await import('../store/usePlayerStore');

    usePlayerStore.getState().playQueue([song1, song2, song3], 0);
    expect(usePlayerStore.getState().nowPlaying?.id).toBe('1');

    usePlayerStore.getState().next();
    expect(usePlayerStore.getState().nowPlaying?.id).toBe('2');

    usePlayerStore.getState().next();
    expect(usePlayerStore.getState().nowPlaying?.id).toBe('3');

    usePlayerStore.getState().next(); // wraps back to the start
    expect(usePlayerStore.getState().nowPlaying?.id).toBe('1');
  });

  it('toggles liked state and keeps likedSongs in sync', async () => {
    const { usePlayerStore } = await import('../store/usePlayerStore');

    expect(usePlayerStore.getState().isLiked('1')).toBe(false);

    usePlayerStore.getState().toggleLike(song1);
    expect(usePlayerStore.getState().isLiked('1')).toBe(true);
    expect(usePlayerStore.getState().likedSongs.map((s) => s.id)).toEqual(['1']);

    usePlayerStore.getState().toggleLike(song1);
    expect(usePlayerStore.getState().isLiked('1')).toBe(false);
    expect(usePlayerStore.getState().likedSongs).toEqual([]);
  });

  it('clamps volume to 0-100', async () => {
    const { usePlayerStore } = await import('../store/usePlayerStore');

    usePlayerStore.getState().setVolume(150);
    expect(usePlayerStore.getState().volume).toBe(100);

    usePlayerStore.getState().setVolume(-20);
    expect(usePlayerStore.getState().volume).toBe(0);
  });
});
