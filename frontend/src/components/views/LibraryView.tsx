import { usePlayerStore } from '../../store/usePlayerStore';
import SongSection from '../SongSection';
import s from './LibraryView.module.css';

export default function LibraryView() {
  const { likedSongs, recentlyPlayed } = usePlayerStore();

  return (
    <>
      <div className={s.pageTitle}>Your Library</div>

      {likedSongs.length > 0 ? (
        <SongSection title="Liked Songs" songs={likedSongs} showAll />
      ) : (
        <div className={s.empty}>
          <div className={s.emptyTitle}>Songs you like will appear here</div>
          Tap ♥ on any song to save it.
        </div>
      )}

      {recentlyPlayed.length > 0 && (
        <SongSection title="Recently Played" songs={recentlyPlayed.slice(0, 20)} showAll />
      )}
    </>
  );
}
