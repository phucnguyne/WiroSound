import { useState } from "react";
import { usePlayerStore } from "../store/usePlayerStore";
import { artFor } from "../utils/art";

const PlayIcon = () => (
  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

export default function QuickAccess() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { recentlyPlayed, likedSongs, playSong } = usePlayerStore();

  // Build quick-access items from recently played + liked songs (deduplicated)
  const items = (() => {
    const seen = new Set<string>();
    const result: { id: string; title: string; imageUrl?: string; song: any }[] = [];

    // Liked songs first
    for (const s of likedSongs) {
      if (seen.has(s.id)) continue;
      seen.add(s.id);
      result.push({ id: s.id, title: s.title, imageUrl: s.imageUrl, song: s });
      if (result.length >= 6) break;
    }

    // Then recently played
    for (const s of recentlyPlayed) {
      if (seen.has(s.id)) continue;
      seen.add(s.id);
      result.push({ id: s.id, title: s.title, imageUrl: s.imageUrl, song: s });
      if (result.length >= 6) break;
    }

    return result;
  })();

  if (items.length === 0) return null;

  return (
    <section className="px-6">
      <div className="grid grid-cols-3 gap-2">
        {items.map((item) => (
          <button
            key={item.id}
            className="flex items-center gap-3 rounded-lg overflow-hidden text-left transition-all duration-150 cursor-pointer group relative"
            style={{
              backgroundColor:
                hoveredId === item.id
                  ? "rgba(139, 92, 246, 0.18)"
                  : "rgba(255, 255, 255, 0.06)",
              border: "none",
              padding: 0,
            }}
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
            onClick={() => playSong(item.song)}
          >
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-12 h-12 object-cover shrink-0"
                style={{ backgroundColor: "#1f1f34" }}
              />
            ) : (
              <div
                className="w-12 h-12 shrink-0"
                style={{ background: artFor(item.id) }}
              />
            )}
            <span className="text-sm font-medium truncate pr-2" style={{ color: "#f0f0f0" }}>{item.title}</span>

            {hoveredId === item.id && (
              <div
                className="absolute right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all"
                style={{
                  background: "linear-gradient(135deg, #8b5cf6, #a78bfa)",
                  boxShadow: "0 4px 12px rgba(139, 92, 246, 0.4)",
                }}
              >
                <PlayIcon />
              </div>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
