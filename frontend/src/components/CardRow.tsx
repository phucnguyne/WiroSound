import { useState } from "react";
import type { Song } from "../types";
import { artFor } from "../utils/art";

interface CardItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  songs?: Song[];
}

interface CardRowProps {
  title: string;
  items: CardItem[];
  variant?: "default" | "artist";
  onItemClick?: (item: CardItem) => void;
}

const PlayIcon = () => (
  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

export default function CardRow({ title, items, variant = "default", onItemClick }: CardRowProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const isArtist = variant === "artist";

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2
          className="text-xl font-bold"
          style={{ color: "#f0f0f0", fontFamily: "'Fraunces', serif", fontStyle: "italic" }}
        >
          {title}
        </h2>
        <button
          className="text-xs font-medium uppercase tracking-widest cursor-pointer transition-colors hover:text-amber-400"
          style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace", background: "none", border: "none", padding: 0 }}
        >
          View all →
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        {items.map((card) => {
          const hovered = hoveredId === card.id;
          return (
            <button
              key={card.id}
              onClick={() => onItemClick?.(card)}
              onMouseEnter={() => setHoveredId(card.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="shrink-0 flex flex-col gap-2 cursor-pointer text-left"
              style={{ width: isArtist ? "120px" : "148px", background: "none", border: "none", padding: 0 }}
            >
              <div
                className="relative overflow-hidden"
                style={{
                  width: isArtist ? "120px" : "148px",
                  height: isArtist ? "120px" : "148px",
                  borderRadius: isArtist ? "50%" : "8px",
                  border: hovered
                    ? `1px solid rgba(200,200,200,0.45)`
                    : `1px solid rgba(200,200,200,0.08)`,
                  transition: "border-color 0.2s",
                }}
              >
                {card.imageUrl ? (
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    className="w-full h-full object-cover"
                    style={{
                      backgroundColor: "#1a1a1e",
                      transform: hovered ? "scale(1.06)" : "scale(1)",
                      transition: "transform 0.3s ease",
                    }}
                  />
                ) : (
                  <div
                    className="w-full h-full"
                    style={{
                      background: artFor(card.id),
                      transform: hovered ? "scale(1.06)" : "scale(1)",
                      transition: "transform 0.3s ease",
                    }}
                  />
                )}
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(to top, rgba(12,12,14,0.7) 0%, transparent 55%)",
                    opacity: hovered ? 1 : 0,
                    transition: "opacity 0.2s",
                  }}
                />
                {!isArtist && hovered && (
                  <div
                    className="absolute bottom-2 right-2 w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#b8b8b8", color: "#0e0e10", boxShadow: "0 4px 12px rgba(200,200,200,0.22)" }}
                  >
                    <PlayIcon />
                  </div>
                )}
              </div>
              <div style={{ width: '100%' }}>
                <p
                  className="text-base font-semibold truncate"
                  style={{
                    color: hovered ? "#e2e2e2" : "#f0f0f0",
                    textAlign: isArtist ? "center" : "left",
                    transition: "color 0.2s",
                  }}
                >
                  {card.title}
                </p>
                <p
                  className="text-sm truncate mt-0.5"
                  style={{ color: "#b8b8b8", textAlign: isArtist ? "center" : "left" }}
                >
                  {card.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
