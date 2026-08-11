import { useEffect, useRef, useState } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { useAuthStore } from '../store/useAuthStore';
import { ArrowLeftIcon, ArrowRightIcon, SearchIcon } from './icons';

export default function Topbar() {
  const { view, searchQuery, setSearchQuery } = usePlayerStore();
  const { isLoggedIn, user, login, logout } = useAuthStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (view === 'search') inputRef.current?.focus();
  }, [view]);

  useEffect(() => {
    const main = document.querySelector('.main');
    if (!main) return;
    const onScroll = () => setScrolled(main.scrollTop > 10);
    main.addEventListener('scroll', onScroll);
    return () => main.removeEventListener('scroll', onScroll);
  }, []);

  const avatarUrl = user?.images?.[0]?.url;
  const initials = user?.display_name?.[0]?.toUpperCase() ?? 'U';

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
              type="text"
              placeholder="What do you want to play?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        ) : (
          <div className="tabbar">
            <button className="pill active">All</button>
            <button className="pill">Music</button>
            <button className="pill">Podcasts</button>
          </div>
        )}
      </div>

      <div className="user-area">
        {isLoggedIn ? (
          <>
            {user?.display_name && (
              <span style={{ color: '#a7a7a7', fontSize: 13 }}>{user.display_name}</span>
            )}
            <button className="user-avatar" onClick={logout} title="Log out">
              {avatarUrl ? (
                <img src={avatarUrl} alt={user?.display_name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : initials}
            </button>
          </>
        ) : (
          <>
            <button className="btn-premium" onClick={login}>
              Log in with Spotify
            </button>
          </>
        )}
      </div>
    </div>
  );
}
