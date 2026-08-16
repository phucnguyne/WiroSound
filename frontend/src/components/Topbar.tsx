import { useEffect, useRef, useState } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { useAuthStore } from '../store/useAuthStore';
import { ArrowLeftIcon, ArrowRightIcon, SearchIcon } from './icons';
import s from './Topbar.module.css';

export default function Topbar() {
  const { view, setView, searchQuery, setSearchQuery } = usePlayerStore();
  const { user, logout } = useAuthStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (view === 'search') inputRef.current?.focus();
  }, [view]);

  useEffect(() => {
    const main = document.querySelector('[data-main]');
    if (!main) return;
    const fn = () => setScrolled(main.scrollTop > 10);
    main.addEventListener('scroll', fn);
    return () => main.removeEventListener('scroll', fn);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  return (
    <div className={scrolled ? s.topbarScrolled : s.topbar}>
      <div className={s.navArrows}>
        <button className={s.navBtn} disabled><ArrowLeftIcon /></button>
        <button className={s.navBtn}><ArrowRightIcon /></button>

        {view === 'search' ? (
          <div className={s.searchBox}>
            <SearchIcon style={{ width: 16, height: 16 }} />
            <input
              ref={inputRef}
              placeholder="What do you want to play?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        ) : (
          <div className={s.tabbar}>
            <button className={s.pillActive}>All</button>
            <button className={s.pill} onClick={() => setView('search')}>Music</button>
            <button className={s.pill}>Podcasts</button>
          </div>
        )}
      </div>

      <div className={s.userArea}>
        <button className={s.btnOutline}>Explore Premium</button>
        
        <div className={s.avatarContainer} ref={dropdownRef}>
          <button 
            className={s.avatar} 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            style={user?.picture ? { backgroundImage: `url(${user.picture})`, backgroundSize: 'cover' } : {}}
          >
            {!user?.picture && (user?.name?.charAt(0).toUpperCase() || '♪')}
          </button>
          
          {dropdownOpen && (
            <div className={s.dropdown}>
              {user && (
                <div className={s.userInfo}>
                  <div className={s.userName}>{user.name}</div>
                  <div className={s.userEmail}>{user.email}</div>
                </div>
              )}
              <button className={s.logoutBtn} onClick={logout}>Log out</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
