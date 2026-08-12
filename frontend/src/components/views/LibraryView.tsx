import { usePlayerStore } from '../../store/usePlayerStore';
import { songs } from '../../data/songs';
import { playlists } from '../../data/playlists';
import { artFor } from '../../utils/art';
import { PlayIcon } from '../icons';

export default function LibraryView() {
  const { liked, playSong, setView } = usePlayerStore();
  const likedSongs = songs.filter((s) => liked.has(s.id));

  return (
    <>
      <div className="page-title">Your Library</div>

      {/* Liked Songs */}
      {likedSongs.length > 0 ? (
        <>
          <div className="section-header">
            <div className="section-title">Liked Songs</div>
          </div>
          <div className="tracklist">
            <div className="trow trow-head">
              <div style={{ textAlign: 'center' }}>#</div>
              <div>Title</div>
              <div>Album</div>
              <div />
              <div style={{ textAlign: 'right' }}>⏱</div>
            </div>
            {likedSongs.map((song, i) => (
              <div
                key={song.id}
                className="trow"
                onClick={() => playSong(song)}
              >
                <div className="trow-idx">{i + 1}</div>
                <div className="trow-playicon"><PlayIcon /></div>
                <div className="trow-title-wrap">
                  {song.imageUrl ? (
                    <img className="trow-art" src={song.imageUrl} alt="" />
                  ) : (
                    <div className="trow-art" style={{ background: artFor(song.id + song.title) }} />
                  )}
                  <div>
                    <div className="trow-title">{song.title}</div>
                    <div className="trow-artist">{song.artist}</div>
                  </div>
                </div>
                <div className="trow-album">{song.album}</div>
                <div />
                <div className="trow-dur">{song.dur}</div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="empty">
          <div className="empty-title">Songs you like will appear here</div>
          Tap the ♥ on any song to save it.
        </div>
      )}

      {/* Playlists */}
      <div className="section-header" style={{ marginTop: 32 }}>
        <div className="section-title">Playlists</div>
      </div>
      <div className="cards-grid">
        {playlists.filter((p) => !p.special).map((p) => (
          <div className="card" key={p.id} onClick={() => setView('library')}>
            <div className="card-art-wrap">
              <div className="card-art" style={{ background: artFor(p.id) }} />
            </div>
            <div className="card-name">{p.name}</div>
            <div className="card-desc">{p.meta}</div>
          </div>
        ))}
      </div>
    </>
  );
}
