import type { Song } from '../types';
import SongRow from './SongRow';
import { PlayIcon } from './icons';
import { usePlayerStore } from '../store/usePlayerStore';

interface SongSectionProps {
  title: string;
  songs: Song[];
  loading?: boolean;
  showAll?: boolean;
}

export default function SongSection({ title, songs, loading, showAll }: SongSectionProps) {
  const { playQueue } = usePlayerStore();

  if (loading) {
    return (
      <>
        <div className="section-header">
          <div className="section-title">{title}</div>
        </div>
        <div className="skeleton-grid">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton-card" />)}
        </div>
      </>
    );
  }

  if (!songs.length) return null;

  return (
    <>
      <div className="section-header">
        <div
          className="section-title"
          style={{ cursor: 'pointer' }}
          onClick={() => playQueue(songs, 0)}
        >
          {title}
        </div>
        {showAll && <button className="show-all">Show all</button>}
      </div>

      <div className="tracklist" style={{ marginBottom: 32 }}>
        <div className="trow trow-head">
          <div style={{ textAlign: 'center' }}>#</div>
          <div>Title</div>
          <div>Album</div>
          <div />
          <div style={{ textAlign: 'right' }}>⏱</div>
        </div>
        {songs.map((song, i) => (
          <SongRow key={song.id} song={song} index={i} queue={songs} />
        ))}
      </div>
    </>
  );
}
