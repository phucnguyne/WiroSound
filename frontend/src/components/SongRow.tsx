import type { Song } from '../types';
import { usePlayerStore } from '../store/usePlayerStore';
import { artFor } from '../utils/art';
import { PlayIcon, PauseIcon, HeartIcon } from './icons';

interface SongRowProps {
  song: Song;
  index: number;
  queue: Song[];
}

export default function SongRow({ song, index, queue }: SongRowProps) {
  const { nowPlaying, isPlaying, isLiked, playSong, toggleLike } = usePlayerStore();
  const playing = nowPlaying?.id === song.id;
  const liked   = isLiked(song.id);
  const hasPreview = !!song.url;

  return (
    <div
      className={`trow${playing ? ' playing' : ''}${!hasPreview ? ' no-preview' : ''}`}
      onClick={() => hasPreview && playSong(song, queue)}
      title={!hasPreview ? 'No preview available' : ''}
    >
      <div className="trow-idx">{index + 1}</div>
      <div className="trow-playicon">
        {playing && isPlaying ? <PauseIcon /> : <PlayIcon />}
      </div>

      <div className="trow-title-wrap">
        {song.imageUrl ? (
          <img className="trow-art" src={song.imageUrl} alt="" />
        ) : (
          <div className="trow-art" style={{ background: artFor(song.id) }} />
        )}
        <div>
          <div className="trow-title">{song.title}</div>
          <div className="trow-artist">{song.artist}</div>
        </div>
      </div>

      <div className="trow-album">{song.album}</div>

      <button
        className={`trow-heart${liked ? ' liked' : ''}`}
        aria-label={liked ? 'Remove from liked' : 'Save to liked'}
        onClick={(e) => { e.stopPropagation(); toggleLike(song); }}
      >
        <HeartIcon />
      </button>

      <div className="trow-dur">{song.dur}</div>
    </div>
  );
}
