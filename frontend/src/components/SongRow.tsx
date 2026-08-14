import type { Song } from '../types';
import { usePlayerStore } from '../store/usePlayerStore';
import { artFor } from '../utils/art';
import { PlayIcon, PauseIcon, HeartIcon } from './icons';
import s from './SongRow.module.css';

interface Props {
  song: Song;
  index: number;
  queue: Song[];
}

export default function SongRow({ song, index, queue }: Props) {
  const { nowPlaying, isPlaying, isLiked, playSong, toggleLike } = usePlayerStore();
  const playing    = nowPlaying?.id === song.id;
  const liked      = isLiked(song.id);
  const hasPreview = !!song.url;

  const rowClass = !hasPreview ? s.rowNoPreview : playing ? s.rowPlaying : s.row;

  return (
    <div
      className={rowClass}
      onClick={() => hasPreview && playSong(song, queue)}
      title={!hasPreview ? 'No preview available' : ''}
    >
      <div className={s.idx}>{index + 1}</div>
      <div className={s.playIcon}>
        {playing && isPlaying ? <PauseIcon /> : <PlayIcon />}
      </div>

      <div className={s.titleWrap}>
        {song.imageUrl
          ? <img className={s.art} src={song.imageUrl} alt="" />
          : <div className={s.art} style={{ background: artFor(song.id) }} />
        }
        <div>
          <div className={s.title}>{song.title}</div>
          <div className={s.artist}>{song.artist}</div>
        </div>
      </div>

      <div className={s.album}>{song.album}</div>

      <button
        className={liked ? s.heartLiked : s.heart}
        onClick={(e) => { e.stopPropagation(); toggleLike(song); }}
        aria-label={liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
      >
        <HeartIcon />
      </button>

      <div className={s.dur}>{song.dur}</div>
    </div>
  );
}
