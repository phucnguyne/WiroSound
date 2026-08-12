import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../store/usePlayerStore';
import { deezerApi, deezerToSong, type ItunesTrack } from '../../services/deezerApi';
import { artFor } from '../../utils/art';
import { PlayIcon } from '../icons';

export default function SearchView() {
  const { searchQuery, playSong } = usePlayerStore();
  const [tracks,  setTracks]  = useState<ItunesTrack[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) { setTracks([]); return; }

    setLoading(true);
    const timeout = setTimeout(() => {
      deezerApi.search(q, 20)
        .then((res) => setTracks(res.data ?? []))
        .catch(() => setTracks([]))
        .finally(() => setLoading(false));
    }, 400);

    return () => clearTimeout(timeout);
  }, [searchQuery]);

  if (!searchQuery.trim()) {
    return (
      <>
        <div className="page-title">Search</div>
        <p style={{ color: '#a7a7a7', marginTop: 8 }}>
          Search for songs, artists, or albums above.
        </p>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <div className="page-title">Searching…</div>
        <div className="skeleton-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      </>
    );
  }

  if (!tracks.length) {
    return (
      <div className="empty">
        <div className="empty-title">No results for "{searchQuery}"</div>
        Try a different spelling or keyword.
      </div>
    );
  }

  return (
    <>
      <div className="page-title">Results for "{searchQuery}"</div>
      <div className="tracklist">
        <div className="trow trow-head">
          <div style={{ textAlign: 'center' }}>#</div>
          <div>Title</div>
          <div>Album</div>
          <div />
          <div style={{ textAlign: 'right' }}>⏱</div>
        </div>

        {tracks.map((track, i) => {
          const song = deezerToSong(track);
          const hasPreview = !!track.previewUrl;
          return (
            <div
              key={track.trackId}
              className={`trow${!hasPreview ? ' no-preview' : ''}`}
              onClick={() => hasPreview && playSong(song)}
              title={!hasPreview ? 'No preview available' : ''}
            >
              <div className="trow-idx">{i + 1}</div>
              <div className="trow-playicon"><PlayIcon /></div>

              <div className="trow-title-wrap">
                {track.artworkUrl100 ? (
                  <img className="trow-art" src={track.artworkUrl100} alt="" />
                ) : (
                  <div className="trow-art" style={{ background: artFor(String(track.trackId)) }} />
                )}
                <div>
                  <div className="trow-title">{track.trackName}</div>
                  <div className="trow-artist">{track.artistName}</div>
                </div>
              </div>

              <div className="trow-album">{track.collectionName}</div>
              <div />
              <div className="trow-dur">{song.dur}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}
