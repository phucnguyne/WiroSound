import { useState } from "react";
import type { Song } from "../types";

interface SongRowProps {
  song: Song;
  index: number;
  isPlaying?: boolean;
  isActive?: boolean;
  onPlay: (song: Song) => void;
  showAlbum?: boolean;
  compact?: boolean;
}

const PlayIcon = () => (
  <svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);
const PauseIcon = () => (
  <svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);

export default function SongRow({ song, index, isPlaying, isActive, onPlay, showAlbum = true, compact = false }: SongRowProps) {
  const [hovered, setHovered] = useState(false);
  const coverSrc = song.imageUrl;
  const durationStr = song.dur || "";

  return (
    <div
      className="flex items-center gap-4 px-4 py-2.5 cursor-pointer transition-all duration-100 group relative"
      style={{
        backgroundColor: isActive ? "rgba(200,200,200,0.07)" : hovered ? "rgba(255,255,255,0.04)" : "transparent",
        borderLeft: isActive ? "2px solid #e2e2e2" : "2px solid transparent",
        paddingLeft: isActive ? "14px" : "16px",
        transition: "background-color 0.1s, border-color 0.2s, padding-left 0.2s",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onPlay(song)}
    >
      {/* Play / pause indicator */}
      <div className="w-8 h-8 shrink-0 flex items-center justify-center">
        {(hovered || isActive) ? (
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{ backgroundColor: isActive ? "#e2e2e2" : "rgba(255,255,255,0.1)", color: isActive ? "#0e0e10" : "#f0f0f0" }}
          >
            {isActive && isPlaying ? <PauseIcon /> : <PlayIcon />}
          </div>
        ) : (
          <span
            className="text-xs tabular-nums text-center w-full"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              color: isActive ? "#e2e2e2" : "#888888",
            }}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>

      {/* Cover */}
      {!compact && coverSrc && (
        <img
          src={coverSrc}
          alt={song.title}
          className="w-10 h-10 rounded object-cover shrink-0"
          style={{ backgroundColor: "#1a1a1e", border: isActive ? "1px solid rgba(200,200,200,0.4)" : "1px solid transparent" }}
        />
      )}

      {/* Title + artist */}
      <div className="flex-1 overflow-hidden min-w-0">
        <p
          className="text-base truncate font-medium leading-tight"
          style={{ color: isActive ? "#ffffff" : "#f0f0f0" }}
        >
          {song.title}
          {song.explicit && (
            <span
              className="ml-2 text-[10px] px-1 py-px rounded"
              style={{ backgroundColor: "rgba(200,200,200,0.15)", color: "#c0c0c0", fontFamily: "'JetBrains Mono', monospace" }}
            >
              E
            </span>
          )}
        </p>
        <p className="text-sm truncate mt-0.5" style={{ color: "#c0c0c0" }}>
          {song.artist}
          {showAlbum && song.album && <span style={{ color: "#b8b8b8" }}> — {song.album}</span>}
        </p>
      </div>



      {/* Duration */}
      <span
        className="text-xs tabular-nums shrink-0 w-10 text-right"
        style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace" }}
      >
        {durationStr}
      </span>
    </div>
  );
}
