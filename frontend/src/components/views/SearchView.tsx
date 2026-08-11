import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../store/usePlayerStore';
import { spotifyApi } from '../../services/spotifyApi';
import { artFor } from '../../utils/art';
import { PlayIcon } from '../icons';

interface SpotifyTrack {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  duration_ms: number;
  preview_url: string | null;
}

interface SpotifyPlaylist {
  id: string;
  name: string;
  description: string;
  images: { url: string }[];
}

function msToMinSec(ms: number) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function SearchView() {
  const { searchQuery, setView, playSong } = usePlayerStore();
  const [tracks, setTracks]     = useState<SpotifyTrack[]>([]);
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) { setTracks([]); setPlaylists([]); return; }

    setLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const data = await spotifyApi.search(q, 'track,playlist', 20);
        setTracks(data.tracks?.items ?? []);
        setPlaylists(data.playlists?.items?.filter(Boolean) ?? []);
      } catch {
        setTracks([]);
        setPlaylists([]);
      } finally {
        setLoading(false);
      }
    }, 400); // debounce 400ms

    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const playTrack = (track: SpotifyTrack) => {
    if (!track.preview_url) return;
    playSong({
      id: track.id,
      title: track.name,
      artist: track.artists.map((a) => a.name).join(', '),
      album: track.album.name,
      dur: msToMinSec(track.duration_ms),
      durationSec: track.duration_ms / 1000,
      url: track.preview_url,
      imageUrl: track.album.images[0]?.url,
    });
  };

  if (!searchQuery.trim()) {
    return (
      <>
        <div className="page-title">Search</div>
        <p style={{ color: '#a7a7a7', marginTop: 8 }}>Search for songs, artists, or playlists above.</p>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <div className="page-title">Searching…</div>
        <div className="skeleton-grid">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton-card" />)}
        </div>
      </>
    );
  }

  if (!tracks.length && !playlists.length) {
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

      {playlists.length > 0 && (
        <>
          <div className="section-header"><div className="section-title">Playlists</div></div>
          <div className="cards-grid" style={{ marginBottom: 32 }}>
            {playlists.slice(0, 5).map((pl) => (
              <div className="card" key={pl.id} onClick={() => setView('library')}>
                <div className="card-art-wrap">
                  {pl.images[0] ? (
                    <img className="card-art" src={pl.images[0].url} alt={pl.name} />
                  ) : (
                    <div className="card-art" style={{ background: artFor(pl.id) }} />
                  )}
                </div>
                <div className="card-name">{pl.name}</div>
                <div className="card-desc">{pl.description || 'Playlist'}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {tracks.length > 0 && (
        <>
          <div className="section-header"><div className="section-title">Songs</div></div>
          <div className="tracklist">
            <div className="trow trow-head">
              <div style={{ textAlign: 'center' }}>#</div>
              <div>Title</div>
              <div>Album</div>
              <div />
              <div style={{ textAlign: 'right' }}>⏱</div>
            </div>
            {tracks.map((track, i) => (
              <div
                key={track.id}
                className={`trow${!track.preview_url ? ' no-preview' : ''}`}
                onClick={() => playTrack(track)}
                title={!track.preview_url ? 'No 30s preview available' : ''}
              >
                <div className="trow-idx">{i + 1}</div>
                <div className="trow-playicon"><PlayIcon /></div>
                <div className="trow-title-wrap">
                  {track.album.images[0] ? (
                    <img className="trow-art" src={track.album.images[0].url} alt="" />
                  ) : (
                    <div className="trow-art" style={{ background: artFor(track.id) }} />
                  )}
                  <div>
                    <div className="trow-title">{track.name}</div>
                    <div className="trow-artist">{track.artists.map((a) => a.name).join(', ')}</div>
                  </div>
                </div>
                <div className="trow-album">{track.album.name}</div>
                <div />
                <div className="trow-dur">{msToMinSec(track.duration_ms)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
