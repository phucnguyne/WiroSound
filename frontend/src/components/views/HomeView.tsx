import { useEffect, useState } from 'react';
import { deezerApi, deezerToSong, type ItunesTrack } from '../../services/deezerApi';
import { usePlayerStore } from '../../store/usePlayerStore';
import { PlayIcon } from '../icons';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeView() {
  const { playSong } = usePlayerStore();
  const [tracks,  setTracks]  = useState<ItunesTrack[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    deezerApi.chart()
      .then((chart) => setTracks(chart.tracks?.data?.slice(0, 20) ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <>
        <div className="page-title">{greeting()}</div>
        <div className="skeleton-grid">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton-card" />)}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-title">{greeting()}</div>

      {/* Quick access grid — top 6 tracks as tiles */}
      {tracks.length > 0 && (
        <div className="quick-grid" style={{ marginBottom: 32 }}>
          {tracks.slice(0, 6).map((track) => {
            const song = deezerToSong(track);
            return (
              <div
                className="quick-item"
                key={track.trackId}
                onClick={() => song.url && playSong(song)}
              >
                <img
                  className="quick-art"
                  src={track.artworkUrl100}
                  alt={track.trackName}
                />
                <span className="quick-name">{track.trackName}</span>
                <button
                  className="quick-play"
                  onClick={(e) => { e.stopPropagation(); song.url && playSong(song); }}
                >
                  <PlayIcon />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Full track list */}
      {tracks.length > 0 && (
        <>
          <div className="section-header">
            <div className="section-title">Top Tracks</div>
          </div>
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
                    <img className="trow-art" src={track.artworkUrl100} alt="" />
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
      )}
    </>
  );
}
