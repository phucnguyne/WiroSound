import type { Song } from '../types';
import { usePlayerStore } from '../store/usePlayerStore';
import SongRow from './SongRow';
import s from './SongSection.module.css';

interface Props {
  title: string;
  songs: Song[];
  loading?: boolean;
  showAll?: boolean;
}

export default function SongSection({ title, songs, loading, showAll }: Props) {
  const { playQueue } = usePlayerStore();

  if (loading) {
    return (
      <div className={s.section}>
        <div className={s.header}>
          <div className={s.title}>{title}</div>
        </div>
        <div className={s.skeletonGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={s.skeletonCard} />
          ))}
        </div>
      </div>
    );
  }

  if (!songs.length) return null;

  return (
    <div className={s.section}>
      <div className={s.header}>
        <div className={s.title} onClick={() => playQueue(songs, 0)}>
          {title}
        </div>
        {showAll && <button className={s.showAll}>Show all</button>}
      </div>

      <div className={s.list}>
        <div className={s.listHead}>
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
    </div>
  );
}
