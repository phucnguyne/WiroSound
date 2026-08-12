import axios from 'axios';
import type { Song } from '../types';

// iTunes Search API — free, no auth, has 30s preview, no CORS issues
const api = axios.create({ baseURL: 'https://itunes.apple.com' });

export interface ItunesTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName: string;
  trackTimeMillis: number;
  previewUrl: string;
  artworkUrl100: string;
  primaryGenreName: string;
}

export interface ItunesResult {
  resultCount: number;
  results: ItunesTrack[];
}

export function itunesTrackToSong(t: ItunesTrack): Song {
  const sec = Math.floor((t.trackTimeMillis ?? 30000) / 1000);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return {
    id:          String(t.trackId),
    title:       t.trackName,
    artist:      t.artistName,
    album:       t.collectionName,
    dur:         `${m}:${String(s).padStart(2, '0')}`,
    durationSec: sec,
    url:         t.previewUrl,
    imageUrl:    t.artworkUrl100?.replace('100x100', '300x300'),
  };
}

// Rename export but keep deezerApi name so other files don't need to change
export const deezerApi = {
  search: async (q: string, limit = 20): Promise<{ data: ItunesTrack[] }> => {
    const { data } = await api.get<ItunesResult>('/search', {
      params: { term: q, limit, media: 'music', entity: 'song' },
    });
    return { data: data.results ?? [] };
  },

  chart: async (): Promise<{
    tracks:    { data: ItunesTrack[] };
    albums:    { data: any[] };
    playlists: { data: any[] };
  }> => {
    // iTunes top 40 via RSS → use search with popular terms as fallback
    const genres = ['pop', 'hip hop', 'rock'];
    const query = genres[Math.floor(Math.random() * genres.length)];
    const { data } = await api.get<ItunesResult>('/search', {
      params: { term: query, limit: 25, media: 'music', entity: 'song' },
    });
    return {
      tracks:    { data: data.results ?? [] },
      albums:    { data: [] },
      playlists: { data: [] },
    };
  },

  track: async (id: string): Promise<ItunesTrack> => {
    const { data } = await api.get<ItunesResult>('/lookup', { params: { id } });
    return data.results[0];
  },

  playlist: async (_id: string) => ({ tracks: { data: [] } }),

  artistTop: async (name: string): Promise<{ data: ItunesTrack[] }> => {
    const { data } = await api.get<ItunesResult>('/search', {
      params: { term: name, limit: 10, media: 'music', entity: 'song' },
    });
    return { data: data.results ?? [] };
  },
};

// re-export converter under deezerToSong name so views don't need to change
export const deezerToSong = itunesTrackToSong;
