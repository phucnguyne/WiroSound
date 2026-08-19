import { useEffect, useState } from "react";
import { usePlayerStore } from "../../store/usePlayerStore";
import { musicApi } from "../../services/musicApi";
import type { Song } from "../../types";
import TrackList from "../TrackList";

const SearchIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" strokeLinecap="round" />
  </svg>
);

const ClearIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
  </svg>
);

export default function SearchView() {
  const { searchQuery: query, setSearchQuery: onQueryChange, playSong: onPlay } = usePlayerStore();
  const [focused, setFocused] = useState(false);
  const q = query.toLowerCase().trim();

  const [songResults, setSongResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) {
      setSongResults([]);
      return;
    }

    let mounted = true;
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const results = await musicApi.search(q, 20);
        if (mounted) {
          setSongResults(results);
        }
      } catch (err) {
        console.error("Search failed", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }, 400);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [q]);

  const hasResults = songResults.length > 0;

  return (
    <div className="flex flex-col gap-8 pb-28">
      <div>
        <div
          className="flex items-center gap-4 rounded-2xl px-5 py-4 transition-all duration-200"
          style={{
            backgroundColor: focused ? "rgba(22,22,28,0.9)" : "rgba(20,20,24,0.7)",
            border: "1.5px solid " + (focused ? "rgba(200,200,200,0.45)" : "rgba(200,200,200,0.15)"),
            boxShadow: focused ? "0 4px 24px rgba(200,200,200,0.08)" : "none",
          }}
        >
          <span style={{ color: focused ? "#b8b8b8" : "#b8b8b8" }}><SearchIcon /></span>
          <input
            autoFocus
            type="text"
            placeholder="Artists, songs, albums, podcasts..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="flex-1 bg-transparent outline-none text-lg"
            style={{ color: "#f0f0f0", fontFamily: "'Outfit', sans-serif" }}
          />
          {query && (
            <button
              onClick={() => onQueryChange("")}
              className="cursor-pointer shrink-0"
              style={{ color: "#b8b8b8" }}
            >
              <ClearIcon />
            </button>
          )}
        </div>
        {q && (
          <p className="mt-2 text-xs px-1" style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace" }}>
            {loading ? "Searching..." : (hasResults
              ? songResults.length + " result" + (songResults.length !== 1 ? "s" : "") + " for \"" + query + "\""
              : "No results for \"" + query + "\"")}
          </p>
        )}
      </div>

      {q && !hasResults && !loading && (
        <div
          className="flex flex-col items-center justify-center py-16 gap-4 rounded-2xl"
          style={{ backgroundColor: "rgba(20,20,24,0.5)", border: "1px solid rgba(200,200,200,0.1)" }}
        >
          <span style={{ fontSize: "44px" }}>🎵</span>
          <p className="text-xl font-bold" style={{ color: "#f0f0f0", fontFamily: "'Fraunces', serif", fontStyle: "italic" }}>Nothing found</p>
          <p className="text-sm" style={{ color: "#b8b8b8" }}>Try a different word, artist name, or album title.</p>
        </div>
      )}

      {songResults.length > 0 && (
        <TrackList
          songs={songResults}
          title="Songs"
          showAlbum={true}
        />
      )}

      {!q && (
        <div className="text-center py-16">
          <p className="text-xl font-bold mb-2" style={{ color: "#f0f0f0", fontFamily: "'Fraunces', serif", fontStyle: "italic" }}>
            Search for music
          </p>
          <p className="text-sm" style={{ color: "#b8b8b8" }}>
            Find songs, artists, and albums from millions of tracks.
          </p>
        </div>
      )}
    </div>
  );
}
