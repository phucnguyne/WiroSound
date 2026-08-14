import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../store/usePlayerStore';
import { musicApi, toSong } from '../../services/musicApi';
import type { Song } from '../../types';
import SongSection from '../SongSection';
import s from './SearchView.module.css';

const GENRES = [
  { id: 'pop',     label: 'Pop',        query: 'pop hits 2025',        color: '#e91429' },
  { id: 'hiphop',  label: 'Hip-Hop',    query: 'hip hop rap 2025',     color: '#1e3264' },
  { id: 'rock',    label: 'Rock',       query: 'rock classics',        color: '#8d67ab' },
  { id: 'kpop',    label: 'K-Pop',      query: 'kpop 2025',            color: '#477d95' },
  { id: 'edm',     label: 'Electronic', query: 'edm dance 2025',       color: '#e8115b' },
  { id: 'rnb',     label: 'R&B',        query: 'rnb soul 2025',        color: '#148a08' },
  { id: 'country', label: 'Country',    query: 'country hits 2025',    color: '#e13300' },
  { id: 'jazz',    label: 'Jazz',       query: 'jazz classics',        color: '#af2896' },
];

export default function SearchView() {
  const { searchQuery } = usePlayerStore();
  const { playQueue } = usePlayerStore();
  const [results,  setResults]  = useState<Song[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [genreMap, setGenreMap] = useState<Record<string, Song[]>>({});

  // Pre-load genre queues for instant play
  useEffect(() => {
    Promise.all(
      GENRES.map((g) =>
        musicApi.search(g.query, 10)
          .then((tracks) => [g.id, tracks.map(toSong)] as const)
          .catch(() => [g.id, []] as const)
      )
    ).then((entries) => setGenreMap(Object.fromEntries(entries)));
  }, []);

  // Debounced search
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) { setResults([]); return; }
    setLoading(true);
    const t = setTimeout(() => {
      musicApi.search(q, 25)
        .then((tracks) => setResults(tracks.map(toSong)))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Empty state — browse genres
  if (!searchQuery.trim()) {
    return (
      <>
        <div className={s.pageTitle}>Browse all</div>
        <div className={s.genreGrid}>
          {GENRES.map((g) => (
            <button
              key={g.id}
              className={s.genreCard}
              style={{ background: g.color }}
              onClick={() => {
                const songs = genreMap[g.id] ?? [];
                if (songs.length) playQueue(songs, 0);
              }}
            >
              <span className={s.genreLabel}>{g.label}</span>
            </button>
          ))}
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <div className={s.pageTitle}>Searching…</div>
        <div className={s.skeletonGrid}>
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className={s.skeletonCard} />)}
        </div>
      </>
    );
  }

  if (!results.length) {
    return (
      <div className={s.empty}>
        <div className={s.emptyTitle}>No results for "{searchQuery}"</div>
        Try a different spelling or keyword.
      </div>
    );
  }

  return <SongSection title={`Results for "${searchQuery}"`} songs={results} />;
}
