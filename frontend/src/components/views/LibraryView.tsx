import { usePlayerStore } from '../../store/usePlayerStore';
import SongSection from '../SongSection';

export default function LibraryView() {
  const { likedSongs, recentlyPlayed } = usePlayerStore();

  return (
    <>
      <div className="page-title">Your Library</div>

      {likedSongs.length > 0 ? (
        <SongSection title="Liked Songs" songs={likedSongs} showAll />
      ) : (
        <div className="empty" style={{ marginBottom: 32 }}>
          <div className="empty-title">Songs you like will appear here</div>
          Tap ♥ on any song to save it.
        </div>
      )}

      {recentlyPlayed.length > 0 && (
        <SongSection title="Recently Played" songs={recentlyPlayed.slice(0, 20)} showAll />
      )}
    </>
  );
}
