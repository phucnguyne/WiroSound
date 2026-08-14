import { useEffect, useRef, useState } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { ArrowLeftIcon, ArrowRightIcon, SearchIcon } from './icons';
import s from './Topbar.module.css';

export default function Topbar() {
  const { view, setView, searchQuery, setSearchQuery } = usePlayerStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [scrolled, setScrolled] = useState(false);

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
        <button className={s.avatar}>♪</button>
      </div>
    </div>
  );
}
