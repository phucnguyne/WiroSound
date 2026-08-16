import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('../services/audio', () => ({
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
}));

const song = {
  id: '1',
  title: 'Song One',
  artist: 'Artist A',
  album: 'Album A',
  dur: '0:30',
  durationSec: 30,
  url: 'https://example.com/1.mp3',
};

describe('SongRow', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    const { usePlayerStore } = await import('../store/usePlayerStore');
    usePlayerStore.setState({
      nowPlaying: null,
      isPlaying: false,
      liked: new Set(),
      likedSongs: [],
      queue: [],
      queueIndex: -1,
      recentlyPlayed: [],
    });
  });

  it('renders the song title and artist', async () => {
    const SongRow = (await import('./SongRow')).default;
    render(<SongRow song={song} index={0} queue={[song]} />);

    expect(screen.getByText('Song One')).toBeInTheDocument();
    expect(screen.getByText('Artist A')).toBeInTheDocument();
  });

  it('plays the song when clicked', async () => {
    const SongRow = (await import('./SongRow')).default;
    const { usePlayerStore } = await import('../store/usePlayerStore');

    render(<SongRow song={song} index={0} queue={[song]} />);
    fireEvent.click(screen.getByText('Song One'));

    expect(usePlayerStore.getState().nowPlaying?.id).toBe('1');
  });

  it('does not play when the song has no preview url', async () => {
    const SongRow = (await import('./SongRow')).default;
    const { usePlayerStore } = await import('../store/usePlayerStore');

    render(<SongRow song={{ ...song, url: '' }} index={0} queue={[song]} />);
    fireEvent.click(screen.getByText('Song One'));

    expect(usePlayerStore.getState().nowPlaying).toBeNull();
  });

  it('toggles liked state without triggering playback', async () => {
    const SongRow = (await import('./SongRow')).default;
    const { usePlayerStore } = await import('../store/usePlayerStore');

    render(<SongRow song={song} index={0} queue={[song]} />);
    fireEvent.click(screen.getByLabelText('Save to Liked Songs'));

    expect(usePlayerStore.getState().isLiked('1')).toBe(true);
    // Clicking the heart shouldn't also start playback.
    expect(usePlayerStore.getState().nowPlaying).toBeNull();
  });
});
