import { usePlayerStore } from "../store/usePlayerStore";
import type { Song } from "../types";
import SongRow from "./SongRow";

interface TrackListProps {
  songs: Song[];
  showAlbum?: boolean;
  title?: string;
  compact?: boolean;
}

export default function TrackList({ songs, showAlbum = true, title, compact = false }: TrackListProps) {
  const { nowPlaying, isPlaying, playSong } = usePlayerStore();

  return (
    <div>
      {title && (
        <h2
          className="text-xl font-bold mb-3 px-4"
          style={{ color: "#f0f0f0", fontFamily: "'Fraunces', serif", fontStyle: "italic" }}
        >
          {title}
        </h2>
      )}

      {/* Header */}
      <div
        className="flex items-center gap-4 px-4 pb-2 mb-1"
        style={{ borderBottom: "1px solid rgba(200,200,200,0.1)" }}
      >
        <span className="w-8 text-center text-xs" style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace" }}>#</span>
        {!compact && <span className="w-10" />}
        <span className="flex-1 text-xs uppercase tracking-widest" style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace" }}>Title</span>
        <span className="w-10 text-right text-xs uppercase tracking-widest" style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace" }}>Time</span>
      </div>

      <div className="flex flex-col">
        {songs.map((song, i) => (
          <SongRow
            key={song.id}
            song={song}
            index={i}
            isActive={nowPlaying?.id === song.id}
            isPlaying={isPlaying && nowPlaying?.id === song.id}
            onPlay={(s) => playSong(s, songs)}
            showAlbum={showAlbum}
            compact={compact}
          />
        ))}
      </div>
    </div>
  );
}
