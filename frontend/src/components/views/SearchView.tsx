import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../store/usePlayerStore';
import { musicApi, toSong } from '../../services/musicApi';
import type { Song } from '../../types';
import SongSection from '../SongSection';

const GENRE_SUGGESTIONS = [
  { id: 'pop',      label: 'Pop',          query: 'pop hits 2025' },
  { id: 'hiphop',   label: 'Hip-Hop',      query: 'hip hop 2025' },
  { id: 'rock',     label: 'Rock',         query: 'rock classics' },
  { id: 'kpop',     label: 'K-Pop',        query: 'kpop 2025' },
  { id: 'edm',      label: 'Electronic',   query: 'edm electronic 2025' },
  { id: 'rnb',      label: 'R&B',          query: 'rnb soul 2025' },
  { id: 'country',  label: 'Country',      query: 'country hits 2025' },
  { id: 'jazz',     label: 'Jazz',         query: 'jazz classics' },
];

const GENRE_COLORS = [
  '#e91429','#1e3264','#8d67ab','#477d95',
  '#e8115b','#148a08','#e13300','#af2896',
];

export default function SearchView() {
  const { searchQuery, setView } = usePlayerStore();
  const [results,  setResults]  = useState<Song[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [genreMap, setGenreMap] = useState<Record<string, Song[]>>({});

  // Load genre suggestions on mount
  useEffect(() => {
    Promise.all(
      GENRE_SUGGESTIONS.map((g) =>
        musicApi.search(g.query, 10).then((tracks) => [g.id, tracks.map(toSong)] as const)
      )
    ).then((entries) => setGenreMap(Object.fromEntries(entries)));
  }, []);

  // Search with debounce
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

  // Empty state — genre browse grid
  if (!searchQuery.trim()) {
    return (
      <>
        <div className="page-title">Browse all</div>
        <div className="genre-grid">
          {GENRE_SUGGESTIONS.map((g, i) => (
            <div
              key={g.id}
              className="genre-card"
              style={{ background: GENRE_COLORS[i % GENRE_COLORS.length] }}
              onClick={() => {
                const songs = genreMap[g.id] ?? [];
                if (songs.length) usePlayerStore.getState().playQueue(songs, 0);
              }}
            >
              <span className="genre-label">{g.label}</span>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <div className="page-title">Searching…</div>
        <div className="skeleton-grid">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton-card" />)}
        </div>
      </>
    );
  }

  if (!results.length) {
    return (
      <div className="empty">
        <div className="empty-title">No results for "{searchQuery}"</div>
        Try a different spelling or keyword.
      </div>
    );
  }

  return (
    <SongSection
      title={`Results for "${searchQuery}"`}
      songs={results}
    />
  );
}
