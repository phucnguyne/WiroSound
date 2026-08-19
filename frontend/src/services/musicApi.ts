import axios from 'axios';
import type { Song } from '../types';

const api = axios.create({ baseURL: 'https://itunes.apple.com' });

export interface ItunesTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName: string;
  trackTimeMillis: number;
  previewUrl: string | null;
  artworkUrl100: string;
  primaryGenreName: string;
  artistId: number;
  collectionId: number;
}

export function toSong(t: ItunesTrack): Song {
  const sec = Math.floor((t.trackTimeMillis ?? 30000) / 1000);
  return {
    id:          String(t.trackId),
    title:       t.trackName,
    artist:      t.artistName,
    album:       t.collectionName ?? '',
    dur:         `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`,
    durationSec: sec,
    url:         t.previewUrl ?? '',
    imageUrl:    t.artworkUrl100?.replace('100x100bb', '300x300bb'),
  };
}

async function search(term: string, limit = 20): Promise<Song[]> {
  const { data } = await api.get<{ results: ItunesTrack[] }>('/search', {
    params: { term, limit, media: 'music', entity: 'song' },
  });
  return (data.results ?? []).filter((t) => t.previewUrl).map(toSong);
}

export const musicApi = {
  search,

  // Home page sections
  featured:  () => search('top hits 2025', 10),
  trending:  () => search('viral hits 2025', 10),
  pop:       () => search('pop hits 2025', 8),
  hiphop:    () => search('hip hop rap 2025', 8),
  rock:      () => search('rock classics', 8),
  kpop:      () => search('kpop 2025', 8),

  // Artist top tracks
  artistTop: (artist: string) => search(artist, 10),

  // Single track lookup
  lookup: async (id: string): Promise<Song | null> => {
    const { data } = await api.get<{ results: ItunesTrack[] }>('/lookup', { params: { id } });
    const track = data.results[0];
    return track ? toSong(track) : null;
  },
};
