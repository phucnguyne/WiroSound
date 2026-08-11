import { useEffect, useState } from 'react';
import { spotifyApi } from '../../services/spotifyApi';
import { usePlayerStore } from '../../store/usePlayerStore';
import { artFor } from '../../utils/art';
import { PlayIcon } from '../icons';
import TrackList from '../TrackList';
import { songs as fallbackSongs } from '../../data/songs';

interface SpotifyPlaylist {
  id: string;
  name: string;
  description: string;
  images: { url: string }[];
}

interface SpotifyTrack {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  duration_ms: number;
  preview_url: string | null;
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function msToMinSec(ms: number) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function HomeView() {
  const { playSong, setView } = usePlayerStore();
  const [featured, setFeatured]   = useState<SpotifyPlaylist[]>([]);
  const [newReleases, setNew]      = useState<SpotifyPlaylist[]>([]);
  const [recentTracks, setRecent] = useState<SpotifyTrack[]>([]);
  const [loading, setLoading]      = useState(true);

  useEffect(() => {
    Promise.all([
      spotifyApi.featured().catch(() => null),
      spotifyApi.newReleases().catch(() => null),
      spotifyApi.likedTracks().catch(() => null),
    ]).then(([feat, newRel, recs]) => {
      setFeatured(feat?.playlists?.items?.slice(0, 5) ?? []);
      setNew(newRel?.albums?.items?.slice(0, 5) ?? []);
      setRecent(recs?.items?.map((i: any) => i.track).slice(0, 6) ?? []);
      setLoading(false);
    });
  }, []);

  const playSpotifyTrack = (track: SpotifyTrack) => {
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

  if (loading) {
    return (
      <>
        <div className="page-title">{greeting()}</div>
        <div className="skeleton-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-title">{greeting()}</div>

      {/* Featured playlists */}
      {featured.length > 0 && (
        <>
          <div className="section-header">
            <div className="section-title">Featured Playlists</div>
            <button className="show-all" onClick={() => setView('library')}>Show all</button>
          </div>
          <div className="cards-grid" style={{ marginBottom: 32 }}>
            {featured.map((pl) => (
              <div className="card" key={pl.id} onClick={() => setView('library')}>
                <div className="card-art-wrap">
                  {pl.images[0] ? (
                    <img className="card-art" src={pl.images[0].url} alt={pl.name} />
                  ) : (
                    <div className="card-art" style={{ background: artFor(pl.id) }} />
                  )}
                  <button className="card-play" onClick={(e) => e.stopPropagation()}>
                    <PlayIcon />
                  </button>
                </div>
                <div className="card-name">{pl.name}</div>
                <div className="card-desc">{pl.description || 'Playlist'}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* New releases */}
      {newReleases.length > 0 && (
        <>
          <div className="section-header">
            <div className="section-title">New Releases</div>
            <button className="show-all">Show all</button>
          </div>
          <div className="cards-grid" style={{ marginBottom: 32 }}>
            {newReleases.map((album: any) => (
              <div className="card" key={album.id}>
                <div className="card-art-wrap">
                  {album.images[0] ? (
                    <img className="card-art" src={album.images[0].url} alt={album.name} />
                  ) : (
                    <div className="card-art" style={{ background: artFor(album.id) }} />
                  )}
                </div>
                <div className="card-name">{album.name}</div>
                <div className="card-desc">{album.artists?.map((a: any) => a.name).join(', ')}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Recommended tracks */}
      {recentTracks.length > 0 && (
        <>
          <div className="section-header">
            <div className="section-title">Recommended</div>
          </div>
          <div className="tracklist">
            <div className="trow trow-head">
              <div style={{ textAlign: 'center' }}>#</div>
              <div>Title</div>
              <div>Album</div>
              <div />
              <div style={{ textAlign: 'right' }}>⏱</div>
            </div>
            {recentTracks.map((track, i) => (
              <div
                key={track.id}
                className={`trow${!track.preview_url ? ' no-preview' : ''}`}
                onClick={() => playSpotifyTrack(track)}
                title={!track.preview_url ? 'No preview available' : undefined}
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

      {/* Fallback if Spotify returns nothing */}
      {featured.length === 0 && newReleases.length === 0 && (
        <TrackList songs={fallbackSongs} />
      )}
    </>
  );
}
