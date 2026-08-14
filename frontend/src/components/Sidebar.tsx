import { useState } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { artFor } from '../utils/art';
import { HomeIcon, SearchIcon, LibraryIcon, PlusIcon } from './icons';
import s from './Sidebar.module.css';

export default function Sidebar() {
  const { view, setView, recentlyPlayed, likedSongs, playQueue } = usePlayerStore();
  const [filter, setFilter] = useState('');

  const items = [
    ...(likedSongs.length > 0
      ? [{ id: '__liked__', name: 'Liked Songs', meta: `${likedSongs.length} songs`, special: true }]
      : []),
    ...recentlyPlayed
      .filter((s, i, arr) => arr.findIndex((x) => x.id === s.id) === i)
      .slice(0, 20)
      .map((song) => ({ id: song.id, name: song.title, meta: song.artist, song })),
  ].filter((item) => item.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className={s.sidebar}>
      {/* Primary nav */}
      <div className={s.box} style={{ padding: '8px 0' }}>
        <button
          className={view === 'home' ? s.navItemActive : s.navItem}
          onClick={() => setView('home')}
        >
          <HomeIcon /><span>Home</span>
        </button>
        <button
          className={view === 'search' ? s.navItemActive : s.navItem}
          onClick={() => setView('search')}
        >
          <SearchIcon /><span>Search</span>
        </button>
      </div>

      {/* Library */}
      <div className={s.boxLibrary}>
        <div className={s.libHeader}>
          <button
            className={view === 'library' ? s.libHeaderBtnActive : s.libHeaderBtn}
            onClick={() => setView('library')}
          >
            <LibraryIcon style={{ width: 18, height: 18, marginRight: 6, verticalAlign: -3 }} />
            <span>Your Library</span>
          </button>
          <button className={s.iconBtn} aria-label="Create playlist">
            <PlusIcon />
          </button>
        </div>

        <div className={s.libSearch}>
          <div className={s.libSearchInner}>
            <SearchIcon style={{ width: 16, height: 16 }} />
            <input
              placeholder="Search in library"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>

        <div className={s.libList}>
          {items.length === 0 && (
            <p className={s.emptyHint}>
              {filter ? 'No results' : 'Play something to build your library'}
            </p>
          )}
          {items.map((item) => (
            <button
              className={s.playlistItem}
              key={item.id}
              onClick={() => {
                if (item.id === '__liked__') {
                  setView('library');
                } else if ('song' in item && item.song) {
                  const { recentlyPlayed } = usePlayerStore.getState();
                  playQueue(recentlyPlayed, recentlyPlayed.findIndex((x) => x.id === item.id));
                }
              }}
            >
              {item.special ? (
                <div
                  className={s.thumb}
                  style={{ background: 'linear-gradient(135deg,#450af5,#c4efd9)' }}
                />
              ) : 'song' in item && item.song?.imageUrl ? (
                <img className={s.thumb} src={item.song.imageUrl} alt="" />
              ) : (
                <div className={s.thumb} style={{ background: artFor(item.id) }} />
              )}
              <div className={s.info}>
                <div className={s.name}>{item.name}</div>
                <div className={s.meta}>{item.meta}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
