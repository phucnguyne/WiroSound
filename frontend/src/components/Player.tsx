import { useRef } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { artFor } from '../utils/art';
import {
  HeartIcon,
  ShuffleIcon,
  PrevIcon,
  PlayIcon,
  PauseIcon,
  NextIcon,
  RepeatIcon,
  QueueIcon,
  VolumeIcon,
} from './icons';

function fmtTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function Player() {
  const {
    nowPlaying,
    isPlaying,
    progress,
    currentSec,
    volume,
    liked,
    shuffle,
    repeat,
    togglePlay,
    next,
    prev,
    seekTo,
    setVolume,
    toggleLike,
    toggleShuffle,
    toggleRepeat,
  } = usePlayerStore();

  const seekRef = useRef<HTMLDivElement>(null);
  const volRef  = useRef<HTMLDivElement>(null);
  const isLiked = liked.has(nowPlaying.id);

  const handleSeekClick = (e: React.MouseEvent) => {
    const el = seekRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    seekTo(((e.clientX - rect.left) / rect.width) * 100);
  };

  const handleVolClick = (e: React.MouseEvent) => {
    const el = volRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setVolume(((e.clientX - rect.left) / rect.width) * 100);
  };

  return (
    <div className="player">

      {/* ── Now playing ── */}
      <div className="now-playing">
        {nowPlaying.imageUrl ? (<img className="now-thumb" src={nowPlaying.imageUrl} alt={nowPlaying.title} />) : (<div className="now-thumb" style={{ background: artFor(nowPlaying.id + nowPlaying.title) }} />)}
        <div className="now-info">
          <div className="now-title">{nowPlaying.title}</div>
          <div className="now-artist">{nowPlaying.artist}</div>
        </div>
        <button
          className={`now-heart${isLiked ? ' liked' : ''}`}
          aria-label={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
          onClick={() => toggleLike(nowPlaying.id)}
        >
          <HeartIcon />
        </button>
      </div>

      {/* ── Transport controls ── */}
      <div className="controls">
        <div className="ctrl-btns">
          <button className={`ctrl-btn${shuffle ? ' toggled' : ''}`} aria-label="Shuffle" onClick={toggleShuffle}>
            <ShuffleIcon />
          </button>
          <button className="ctrl-btn" aria-label="Previous" onClick={prev}>
            <PrevIcon />
          </button>
          <button className="play-main" aria-label={isPlaying ? 'Pause' : 'Play'} onClick={togglePlay}>
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button className="ctrl-btn" aria-label="Next" onClick={next}>
            <NextIcon />
          </button>
          <button className={`ctrl-btn${repeat ? ' toggled' : ''}`} aria-label="Repeat" onClick={toggleRepeat}>
            <RepeatIcon />
          </button>
        </div>

        {/* Seek bar — progress driven by Howler via audioService.onProgress */}
        <div className="progress-bar">
          <span className="time">{fmtTime(currentSec)}</span>
          <div
            className="progress-track"
            ref={seekRef}
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            onClick={handleSeekClick}
          >
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="time right">{nowPlaying.dur}</span>
        </div>
      </div>

      {/* ── Volume ── */}
      <div className="vol-area">
        <button aria-label="Queue"><QueueIcon /></button>
        <button aria-label="Volume"><VolumeIcon /></button>
        <div className="vol-slider" ref={volRef} onClick={handleVolClick}>
          <div className="vol-fill" style={{ width: `${volume}%` }} />
        </div>
      </div>

    </div>
  );
}
