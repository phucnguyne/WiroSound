import { useState } from 'react';
import type { Song } from '../types';
import SongRow from './SongRow';
import s from './SongSection.module.css';

interface SongSectionProps {
  title: string;
  songs: Song[];
  showAll?: boolean;
  showAlbum?: boolean;
}

export default function SongSection({ title, songs, showAll = false, showAlbum = true }: SongSectionProps) {
  const [expanded, setExpanded] = useState(showAll);
  const visible = expanded ? songs : songs.slice(0, 5);

  return (
    <section className={s.section}>
      <h2 className={s.heading}>{title}</h2>

      {/* Track list header */}
      <div className={s.listHeader}>
        <span className={s.headerIdx}>#</span>
        <span className={s.headerCover} />
        <span className={s.headerTitle}>Title</span>
        <span className={s.headerDur}>Time</span>
      </div>

      {/* Song rows */}
      {visible.map((song, i) => (
        <SongRow
          key={song.id}
          song={song}
          index={i}
          showAlbum={showAlbum}
        />
      ))}

      {!expanded && songs.length > 5 && (
        <button className={s.showAllBtn} onClick={() => setExpanded(true)}>
          Show all {songs.length} tracks →
        </button>
      )}
    </section>
  );
}
