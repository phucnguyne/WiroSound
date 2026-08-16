import { useRef, useState, useEffect } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { audioService } from '../services/audio';
import { artFor } from '../utils/art';
import {
  HeartIcon, ShuffleIcon, PrevIcon,
  PlayIcon, PauseIcon, NextIcon,
  RepeatIcon, QueueIcon, VolumeIcon,
} from './icons';
import s from './Player.module.css';

function fmtTime(sec: number) {
  if (!isFinite(sec) || sec < 0) return '0:00';
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}

export default function Player() {
  const {
    nowPlaying, isPlaying, progress, currentSec, volume,
    shuffle, repeat, isLiked,
    togglePlay, next, prev, seekTo, setVolume,
    toggleLike, toggleShuffle, toggleRepeat,
  } = usePlayerStore();

  const seekRef = useRef<HTMLDivElement>(null);
  const volRef  = useRef<HTMLDivElement>(null);

  // Track the actual audio duration (preview is ~30s)
  const [audioDuration, setAudioDuration] = useState(0);

  useEffect(() => {
    audioService.onDuration((dur) => setAudioDuration(dur));
  }, []);

  // Reset duration when track changes
  useEffect(() => {
    setAudioDuration(0);
  }, [nowPlaying?.id]);

  if (!nowPlaying) {
    return (
      <div className={s.playerEmpty}>
        <span className={s.emptyMsg}>Pick a song to start listening</span>
      </div>
    );
  }

  const liked = isLiked(nowPlaying.id);

  const onSeek = (e: React.MouseEvent) => {
    const rect = seekRef.current?.getBoundingClientRect();
    if (rect) seekTo(((e.clientX - rect.left) / rect.width) * 100);
  };

  const onVol = (e: React.MouseEvent) => {
    const rect = volRef.current?.getBoundingClientRect();
    if (rect) setVolume(((e.clientX - rect.left) / rect.width) * 100);
  };

  // Use the real audio duration (preview ~30s), fall back to song.dur
  const displayDuration = audioDuration > 0 ? fmtTime(audioDuration) : nowPlaying.dur;

  return (
    <div className={s.player}>
      {/* Now playing */}
      <div className={s.nowPlaying}>
        {nowPlaying.imageUrl ? (
          <img className={s.thumb} src={nowPlaying.imageUrl} alt={nowPlaying.title} />
        ) : (
          <div className={s.thumb} style={{ background: artFor(nowPlaying.id) }} />
        )}
        <div className={s.info}>
          <div className={s.title}>{nowPlaying.title}</div>
          <div className={s.artist}>{nowPlaying.artist}</div>
        </div>
        <button
          className={`${s.heartBtn}${liked ? ` ${s.heartBtnLiked}` : ''}`}
          onClick={() => toggleLike(nowPlaying)}
        >
          <HeartIcon />
        </button>
      </div>

      {/* Controls */}
      <div className={s.controls}>
        <div className={s.ctrlBtns}>
          <button className={shuffle ? s.ctrlBtnActive : s.ctrlBtn} onClick={toggleShuffle}><ShuffleIcon /></button>
          <button className={s.ctrlBtn} onClick={prev}><PrevIcon /></button>
          <button className={s.playBtn} onClick={togglePlay}>
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button className={s.ctrlBtn} onClick={next}><NextIcon /></button>
          <button className={repeat ? s.ctrlBtnActive : s.ctrlBtn} onClick={toggleRepeat}><RepeatIcon /></button>
        </div>

        <div className={s.progressBar}>
          <span className={s.time}>{fmtTime(currentSec)}</span>
          <div className={s.seekTrack} ref={seekRef} onClick={onSeek}>
            <div className={s.seekFill} style={{ width: `${progress}%` }} />
          </div>
          <span className={s.timeRight}>{displayDuration}</span>
        </div>
      </div>

      {/* Volume */}
      <div className={s.volArea}>
        <button aria-label="Queue"><QueueIcon /></button>
        <button aria-label="Volume"><VolumeIcon /></button>
        <div className={s.volSlider} ref={volRef} onClick={onVol}>
          <div className={s.volFill} style={{ width: `${volume}%` }} />
        </div>
      </div>
    </div>
  );
}
