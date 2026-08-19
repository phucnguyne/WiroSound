export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  dur?: string;
  durationSec?: number;
  url?: string;
  imageUrl?: string;
  explicit?: boolean;
}

export type ViewName = 'home' | 'search' | 'library';
