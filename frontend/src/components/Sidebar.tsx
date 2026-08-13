import { useState } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { artFor } from '../utils/art';
import { HomeIcon, SearchIcon, LibraryIcon, PlusIcon } from './icons';

export default function Sidebar() {
  const { view, setView, recentlyPlayed, likedSongs, playQueue } = usePlayerStore();
  const [filter, setFilter] = useState('');

  const items = [
    ...(likedSongs.length > 0
      ? [{ id: '__liked__', name: 'Liked Songs', meta: `${likedSongs.length} songs`, special: true }]
      : []),
    ...recentlyPlayed
      .filter((s, i, arr) => arr.findIndex((x) => x.id === s.id) === i) // dedupe
      .slice(0, 20)
      .map((s) => ({ id: s.id, name: s.title, meta: s.artist, song: s })),
  ].filter((item) => item.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="sidebar">
      {/* Primary nav */}
      <div className="sidebar-box" style={{ padding: '8px 0' }}>
        <button className={`nav-item${view === 'home'   ? ' active' : ''}`} onClick={() => setView('home')}>
          <HomeIcon /><span>Home</span>
        </button>
        <button className={`nav-item${view === 'search' ? ' active' : ''}`} onClick={() => setView('search')}>
          <SearchIcon /><span>Search</span>
        </button>
      </div>

      {/* Library */}
      <div className="sidebar-box" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div className="lib-header">
          <button
            className={`lib-header-btn${view === 'library' ? ' active' : ''}`}
            onClick={() => setView('library')}
          >
            <LibraryIcon style={{ width: 18, height: 18, marginRight: 6, verticalAlign: -3 }} />
            <span>Your Library</span>
          </button>
          <button className="icon-btn" aria-label="Create playlist"><PlusIcon /></button>
        </div>

        <div className="lib-search">
          <div className="lib-search-inner">
            <SearchIcon style={{ width: 16, height: 16 }} />
            <input
              placeholder="Search in library"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>

        <div style={{ overflowY: 'auto', flex: 1 }}>
          {items.length === 0 && (
            <div style={{ padding: '16px', color: '#6a6a6a', fontSize: 13 }}>
              {filter ? 'No results' : 'Play something to build your library'}
            </div>
          )}

          {items.map((item) => (
            <button
              className="playlist-item"
              key={item.id}
              onClick={() => {
                if (item.id === '__liked__') {
                  setView('library');
                } else if ('song' in item && item.song) {
                  const { recentlyPlayed } = usePlayerStore.getState();
                  playQueue(recentlyPlayed, recentlyPlayed.findIndex((s) => s.id === item.id));
                }
              }}
            >
              {item.special ? (
                <div className="playlist-thumb" style={{ background: 'linear-gradient(135deg,#450af5,#c4efd9)', borderRadius: 4 }} />
              ) : 'song' in item && item.song?.imageUrl ? (
                <img className="playlist-thumb" src={item.song.imageUrl} alt="" style={{ borderRadius: 4 }} />
              ) : (
                <div className="playlist-thumb" style={{ background: artFor(item.id), borderRadius: 4 }} />
              )}
              <div className="playlist-info">
                <div className="playlist-name">{item.name}</div>
                <div className="playlist-meta">{item.meta}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
