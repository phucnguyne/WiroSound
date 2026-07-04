export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  dur: string;
  durationSec: number;
  url: string;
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