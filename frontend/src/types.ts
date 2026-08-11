export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  dur: string;
  durationSec: number;
  url: string;
  imageUrl?: string; // real album art from Spotify; falls back to artFor() gradient
}

export interface Playlist {
  id: string;
  name: string;
  meta: string;
  pinned?: boolean;
  special?: boolean;
}

export interface CardItem {
  id: string;
  name: string;
  desc: string;
}

export type ViewName = 'home' | 'search' | 'library';
