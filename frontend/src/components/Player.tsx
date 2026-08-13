import { useRef } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { artFor } from '../utils/art';
import {
  HeartIcon, ShuffleIcon, PrevIcon,
  PlayIcon, PauseIcon, NextIcon,
  RepeatIcon, QueueIcon, VolumeIcon,
} from './icons';

function fmtTime(sec: number) {
  if (!isFinite(sec) || sec < 0) return '0:00';
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}

export default function Player() {
  const {
    nowPlaying, isPlaying, progress, currentSec, durationSec, volume,
    shuffle, repeat, isLiked,
    togglePlay, next, prev, seekTo, setVolume,
    toggleLike, toggleShuffle, toggleRepeat,
  } = usePlayerStore();

  const seekRef = useRef<HTMLDivElement>(null);
  const volRef  = useRef<HTMLDivElement>(null);

  if (!nowPlaying) {
    return (
      <div className="player player-empty">
        <div style={{ color: '#6a6a6a', fontSize: 13, margin: 'auto' }}>
          Pick a song to start listening
        </div>
      </div>
    );
  }

  const liked = isLiked(nowPlaying.id);

  const onSeek = (e: React.MouseEvent) => {
    const rect = seekRef.current?.getBoundingClientRect();
    if (!rect) return;
    seekTo(((e.clientX - rect.left) / rect.width) * 100);
  };

  const onVol = (e: React.MouseEvent) => {
    const rect = volRef.current?.getBoundingClientRect();
    if (!rect) return;
    setVolume(((e.clientX - rect.left) / rect.width) * 100);
  };

  return (
    <div className="player">
      {/* Now playing */}
      <div className="now-playing">
        {nowPlaying.imageUrl ? (
          <img className="now-thumb" src={nowPlaying.imageUrl} alt={nowPlaying.title} />
        ) : (
          <div className="now-thumb" style={{ background: artFor(nowPlaying.id) }} />
        )}
        <div className="now-info">
          <div className="now-title">{nowPlaying.title}</div>
          <div className="now-artist">{nowPlaying.artist}</div>
        </div>
        <button
          className={`now-heart${liked ? ' liked' : ''}`}
          onClick={() => toggleLike(nowPlaying)}
        >
          <HeartIcon />
        </button>
      </div>

      {/* Controls */}
      <div className="controls">
        <div className="ctrl-btns">
          <button className={`ctrl-btn${shuffle ? ' toggled' : ''}`} onClick={toggleShuffle}><ShuffleIcon /></button>
          <button className="ctrl-btn" onClick={prev}><PrevIcon /></button>
          <button className="play-main" onClick={togglePlay}>
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button className="ctrl-btn" onClick={next}><NextIcon /></button>
          <button className={`ctrl-btn${repeat ? ' toggled' : ''}`} onClick={toggleRepeat}><RepeatIcon /></button>
        </div>
        <div className="progress-bar">
          <span className="time">{fmtTime(currentSec)}</span>
          <div className="progress-track" ref={seekRef} onClick={onSeek}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="time right">{fmtTime(durationSec || nowPlaying.durationSec)}</span>
        </div>
      </div>

      {/* Volume */}
      <div className="vol-area">
        <button aria-label="Queue"><QueueIcon /></button>
        <button aria-label="Volume"><VolumeIcon /></button>
        <div className="vol-slider" ref={volRef} onClick={onVol}>
          <div className="vol-fill" style={{ width: `${volume}%` }} />
        </div>
      </div>
    </div>
  );
}
