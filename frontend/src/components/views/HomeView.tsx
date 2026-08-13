import { useEffect, useState } from 'react';
import { musicApi, toSong } from '../../services/musicApi';
import { usePlayerStore } from '../../store/usePlayerStore';
import type { Song } from '../../types';
import SongSection from '../SongSection';
import CardGrid from '../CardGrid';
import SongRow from '../SongRow';
import { artFor } from '../../utils/art';
import { PlayIcon } from '../icons';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

interface Section { title: string; songs: Song[]; }

export default function HomeView() {
  const { recentlyPlayed, playQueue } = usePlayerStore();
  const [sections, setSections]   = useState<Section[]>([]);
  const [featured, setFeatured]   = useState<Song[]>([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([
      musicApi.featured(),
      musicApi.trending(),
      musicApi.pop(),
      musicApi.hiphop(),
      musicApi.rock(),
      musicApi.kpop(),
    ]).then(([feat, trend, pop, hiphop, rock, kpop]) => {
      setFeatured(feat.map(toSong));
      setSections([
        { title: 'Trending Now',    songs: trend.map(toSong) },
        { title: 'Pop Hits',        songs: pop.map(toSong) },
        { title: 'Hip-Hop & Rap',   songs: hiphop.map(toSong) },
        { title: 'Rock Classics',   songs: rock.map(toSong) },
        { title: 'K-Pop',           songs: kpop.map(toSong) },
      ]);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <>
        <div className="page-title">{greeting()}</div>
        <div className="skeleton-grid">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton-card" />)}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-title">{greeting()}</div>

      {/* Recently played — only if there's history */}
      {recentlyPlayed.length > 0 && (
        <div className="quick-grid" style={{ marginBottom: 32 }}>
          {recentlyPlayed.slice(0, 6).map((song) => (
            <div
              className="quick-item"
              key={song.id}
              onClick={() => playQueue(recentlyPlayed, recentlyPlayed.findIndex(s => s.id === song.id))}
            >
              {song.imageUrl
                ? <img className="quick-art" src={song.imageUrl} alt={song.title} />
                : <div className="quick-art" style={{ background: artFor(song.id) }} />
              }
              <span className="quick-name">{song.title}</span>
              <button className="quick-play" onClick={(e) => { e.stopPropagation(); playQueue(recentlyPlayed, recentlyPlayed.findIndex(s => s.id === song.id)); }}>
                <PlayIcon />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Featured — card grid */}
      {featured.length > 0 && (
        <CardGrid
          title="Top Charts"
          items={featured.map((s) => ({
            id: s.id,
            name: s.title,
            desc: s.artist,
            imageUrl: s.imageUrl,
            songs: featured,
          }))}
        />
      )}

      {/* Genre sections */}
      {sections.map((section) => (
        <SongSection
          key={section.title}
          title={section.title}
          songs={section.songs}
          showAll
        />
      ))}
    </>
  );
}
