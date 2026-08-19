import { useState, useRef } from "react";
import { usePlayerStore } from "../store/usePlayerStore";
import { audioService } from "../services/audio";
import { artFor } from "../utils/art";

const PlayIcon = () => (
  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);
const PauseIcon = () => (
  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);
const PrevIcon = () => (
  <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
    <polygon points="19 20 9 12 19 4 19 20" />
    <rect x="4" y="4" width="3" height="16" rx="1" />
  </svg>
);
const NextIcon = () => (
  <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
    <polygon points="5 4 15 12 5 20 5 4" />
    <rect x="17" y="4" width="3" height="16" rx="1" />
  </svg>
);
const HeartIcon = ({ liked }: { liked: boolean }) => (
  <svg width="14" height="14" fill={liked ? "#f0f0f0" : "none"} stroke={liked ? "#f0f0f0" : "currentColor"} strokeWidth="2" viewBox="0 0 24 24">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const VolumeIcon = () => (
  <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" />
  </svg>
);

function fmtTime(sec: number) {
  if (!isFinite(sec) || sec < 0) return '0:00';
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}

export default function PlayerIsland() {
  const {
    nowPlaying: currentSong, isPlaying, progress, currentSec, volume,
    isLiked,
    togglePlay, next, prev, seekTo, setVolume,
    toggleLike,
  } = usePlayerStore();

  const [audioDuration, setAudioDuration] = useState(0);

  if (!currentSong) return null;

  const displayDuration = audioDuration > 0 ? fmtTime(audioDuration) : currentSong.dur;
  const liked = isLiked(currentSong.id);

  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-4 px-4 py-2.5 rounded-2xl"
      style={{
        backgroundColor: "rgba(14,14,16,0.88)",
        backdropFilter: "blur(28px)",
        border: "1px solid rgba(200,200,200,0.14)",
        boxShadow: isPlaying 
          ? "0 8px 48px rgba(0,0,0,0.6), 0 0 18px rgba(240,240,240,0.08), 0 0 0 1px rgba(255,255,255,0.05) inset"
          : "0 8px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05) inset",
        width: "640px",
        zIndex: 100,
        transition: "box-shadow 0.6s ease",
      }}
    >
      {/* Album thumb */}
      {currentSong.imageUrl ? (
        <img
          src={currentSong.imageUrl}
          alt={currentSong.title}
          className="w-11 h-11 rounded-lg object-cover shrink-0"
          style={{
            backgroundColor: "#1a1a1e",
            boxShadow: isPlaying ? "0 0 14px rgba(200,200,200,0.22)" : "none",
            transition: "box-shadow 0.4s ease",
          }}
        />
      ) : (
        <div 
          className="w-11 h-11 rounded-lg shrink-0"
          style={{
            background: artFor(currentSong.id),
            boxShadow: isPlaying ? "0 0 14px rgba(200,200,200,0.22)" : "none",
            transition: "box-shadow 0.4s ease",
          }}
        />
      )}

      {/* Song info */}
      <div className="w-36 shrink-0 overflow-hidden">
        <p className="text-base font-semibold truncate" style={{ color: "#f0f0f0", fontFamily: "'Fraunces', serif", fontStyle: "italic" }}>
          {currentSong.title}
        </p>
        <p className="text-sm truncate mt-0.5" style={{ color: "#c0c0c0" }}>
          {currentSong.artist}
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 shrink-0">
        <button onClick={prev} className="cursor-pointer hover:text-white transition-colors" style={{ color: "#c0c0c0", background: 'none', border: 'none', padding: 0 }}>
          <PrevIcon />
        </button>
        <button
          onClick={togglePlay}
          className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
          style={{
            backgroundColor: "#f0f0f0",
            color: "#0e0e10",
            border: 'none',
            boxShadow: isPlaying ? "0 0 18px rgba(240,240,240,0.28)" : "0 2px 8px rgba(240,240,240,0.12)",
            transition: "box-shadow 0.3s ease",
          }}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button onClick={next} className="cursor-pointer hover:text-white transition-colors" style={{ color: "#c0c0c0", background: 'none', border: 'none', padding: 0 }}>
          <NextIcon />
        </button>
      </div>

      {/* Progress bar + timestamps */}
      <div className="flex-1 flex flex-col gap-1 min-w-0">
        <div
          className="w-full h-1 rounded-full cursor-pointer group relative"
          style={{ backgroundColor: "rgba(200,200,200,0.15)" }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            seekTo(((e.clientX - rect.left) / rect.width) * 100);
          }}
        >
          <div
            className="h-full rounded-full transition-none"
            style={{ width: `${progress}%`, backgroundColor: "#b8b8b8" }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-white"
            style={{ left: `calc(${progress}% - 5px)` }}
          />
        </div>
        <div className="flex justify-between" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          <span className="text-[10px]" style={{ color: "#b8b8b8" }}>{fmtTime(currentSec)}</span>
          <span className="text-[10px]" style={{ color: "#b8b8b8" }}>{displayDuration}</span>
        </div>
      </div>

      {/* Volume + heart */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => toggleLike(currentSong)}
          className="cursor-pointer transition-colors"
          style={{ color: liked ? "#f0f0f0" : "#b8b8b8", background: 'none', border: 'none', padding: 0 }}
        >
          <HeartIcon liked={liked} />
        </button>
        <div className="flex items-center gap-1.5">
          <span style={{ color: "#b8b8b8" }}><VolumeIcon /></span>
          <div
            className="w-16 h-1 rounded-full cursor-pointer"
            style={{ backgroundColor: "rgba(200,200,200,0.15)" }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setVolume(((e.clientX - rect.left) / rect.width) * 100);
            }}
          >
            <div className="h-full rounded-full" style={{ width: `${volume}%`, backgroundColor: "#c0c0c0" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
