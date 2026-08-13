import { useEffect, useRef, useState } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { ArrowLeftIcon, ArrowRightIcon, SearchIcon } from './icons';

export default function Topbar() {
  const { view, setView, searchQuery, setSearchQuery } = usePlayerStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (view === 'search') inputRef.current?.focus();
  }, [view]);

  useEffect(() => {
    const main = document.querySelector('.main');
    if (!main) return;
    const fn = () => setScrolled(main.scrollTop > 10);
    main.addEventListener('scroll', fn);
    return () => main.removeEventListener('scroll', fn);
  }, []);

  return (
    <div className={`topbar${scrolled ? ' scrolled' : ''}`}>
      <div className="nav-arrows">
        <button className="nav-btn" disabled><ArrowLeftIcon /></button>
        <button className="nav-btn"><ArrowRightIcon /></button>

        {view === 'search' ? (
          <div className="search-box">
            <SearchIcon style={{ width: 16, height: 16 }} />
            <input
              ref={inputRef}
              placeholder="What do you want to play?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        ) : (
          <div className="tabbar">
            <button className="pill active">All</button>
            <button className="pill" onClick={() => { setView('search'); }}>Music</button>
            <button className="pill">Podcasts</button>
          </div>
        )}
      </div>

      <div className="user-area">
        <button
          className="btn-premium"
          onClick={() => window.open('https://www.apple.com/apple-music/', '_blank')}
        >
          Apple Music
        </button>
        <button
          className="user-avatar"
          style={{ background: '#1ed760', color: '#000', fontSize: 10, fontWeight: 800 }}
        >
          ♪
        </button>
      </div>
    </div>
  );
}
