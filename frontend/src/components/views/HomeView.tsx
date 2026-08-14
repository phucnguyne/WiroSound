import { useEffect, useState } from 'react';
import { musicApi, toSong } from '../../services/musicApi';
import { usePlayerStore } from '../../store/usePlayerStore';
import type { Song } from '../../types';
import SongSection from '../SongSection';
import CardGrid from '../CardGrid';
import { artFor } from '../../utils/art';
import { PlayIcon } from '../icons';
import s from './HomeView.module.css';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

interface Section { title: string; songs: Song[] }

export default function HomeView() {
  const { recentlyPlayed, playQueue } = usePlayerStore();
  const [sections, setSections] = useState<Section[]>([]);
  const [featured, setFeatured] = useState<Song[]>([]);
  const [loading,  setLoading]  = useState(true);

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
        { title: 'Trending Now',  songs: trend.map(toSong) },
        { title: 'Pop Hits',      songs: pop.map(toSong) },
        { title: 'Hip-Hop & Rap', songs: hiphop.map(toSong) },
        { title: 'Rock Classics', songs: rock.map(toSong) },
        { title: 'K-Pop',         songs: kpop.map(toSong) },
      ]);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <>
        <div className={s.pageTitle}>{greeting()}</div>
        <div className={s.skeletonGrid}>
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className={s.skeletonCard} />)}
        </div>
      </>
    );
  }

  return (
    <>
      <div className={s.pageTitle}>{greeting()}</div>

      {/* Recently played */}
      {recentlyPlayed.length > 0 && (
        <div className={s.quickGrid}>
          {recentlyPlayed.slice(0, 6).map((song) => {
            const idx = recentlyPlayed.findIndex((x) => x.id === song.id);
            return (
              <div
                className={s.quickItem}
                key={song.id}
                onClick={() => playQueue(recentlyPlayed, idx)}
              >
                {song.imageUrl
                  ? <img className={s.quickArt} src={song.imageUrl} alt={song.title} />
                  : <div className={s.quickArt} style={{ background: artFor(song.id) }} />
                }
                <span className={s.quickName}>{song.title}</span>
                <button
                  className={s.quickPlay}
                  onClick={(e) => { e.stopPropagation(); playQueue(recentlyPlayed, idx); }}
                >
                  <PlayIcon />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Featured card grid */}
      {featured.length > 0 && (
        <CardGrid
          title="Top Charts"
          items={featured.map((song) => ({
            id: song.id,
            name: song.title,
            desc: song.artist,
            imageUrl: song.imageUrl,
            songs: featured,
          }))}
        />
      )}

      {/* Genre sections */}
      {sections.map((section) => (
        <SongSection key={section.title} title={section.title} songs={section.songs} showAll />
      ))}
    </>
  );
}
