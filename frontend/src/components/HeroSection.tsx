import type { Song } from "../types";

interface HeroSectionProps {
  song: Song;
  isPlaying: boolean;
  isActive: boolean;
  onPlay: (song: Song) => void;
  coverUrl?: string;
}

const PlayIcon = () => (
  <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);
const PauseIcon = () => (
  <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);

export default function HeroSection({ song, isPlaying, isActive, onPlay, coverUrl }: HeroSectionProps) {
  const playing = isActive && isPlaying;
  const image = coverUrl || song.imageUrl;
  const color = "#b8b8b8";

  return (
    <div className="relative rounded-2xl overflow-hidden" style={{ height: "340px" }}>
      {/* Background image */}
      {image ? (
        <img
          src={image}
          alt={song.album}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ backgroundColor: "#1a1a1e" }}
        />
      ) : (
        <div className="absolute inset-0" style={{ backgroundColor: "#1a1a1e" }} />
      )}

      {/* Multi-layer gradient for legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(14,14,16,0.92) 0%, rgba(14,14,16,0.48) 40%, rgba(14,14,16,0.06) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(14,14,16,0.38) 0%, transparent 60%)",
        }}
      />

      {/* Glow */}
      <div
        className="absolute bottom-0 left-0 w-96 h-48 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at bottom left, ${color}40 0%, transparent 70%)`,
        }}
      />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end p-8">
        <div className="mb-1 flex items-center gap-2">
          <span
            className="text-xs font-semibold uppercase tracking-[0.18em]"
            style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace" }}
          >
            Featured Album
          </span>
        </div>

        <h1
          className="text-5xl font-bold leading-none mb-1"
          style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", color: "#f0f0f0" }}
        >
          {song.album || song.title}
        </h1>
        <p className="text-base mb-6" style={{ color: "#c0c0c0" }}>
          {song.artist}
        </p>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onPlay(song)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm cursor-pointer active:scale-95 transition-transform"
            style={{
              backgroundColor: color,
              color: "#ffffff",
              boxShadow: playing ? `0 0 20px ${color}80` : `0 4px 16px ${color}40`,
              transition: "box-shadow 0.3s ease",
            }}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
            {playing ? "Pause" : "Play Album"}
          </button>
        </div>
      </div>
    </div>
  );
}
