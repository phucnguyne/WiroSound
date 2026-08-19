import { useState } from "react";
import { usePlayerStore } from "../store/usePlayerStore";

type View = "home" | "search" | "library";

const ChevronLeft = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronRight = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" strokeLinecap="round" />
  </svg>
);

const BellIcon = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function TopBar() {
  const { view: currentView, setView: onNavigate, searchQuery, setSearchQuery: onSearchChange } = usePlayerStore();
  const [focused, setFocused] = useState(false);

  const titles: Record<View, string> = {
    home: "Good evening",
    search: "Search",
    library: "Your Library",
  };

  const subtitle: Record<View, string> = {
    home: "Ready to listen?",
    search: "Discover new music",
    library: "Your saved tracks and playlists",
  };

  return (
    <header
      style={{
        backgroundColor: "rgba(11, 11, 20, 0.85)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(139, 92, 246, 0.1)",
      }}
      className="shrink-0 flex items-center gap-4 px-6 py-3 h-16"
    >
      {/* Nav tabs */}
      <div className="flex items-center gap-6 text-sm font-medium">
        {(["home", "search", "library"] as View[]).map((v) => {
          const isActive = currentView === v;
          return (
            <button
              key={v}
              onClick={() => onNavigate(v)}
              className="relative py-1 capitalize cursor-pointer transition-colors"
              style={{
                color: isActive ? "#f0f0f0" : "#b8b8b8",
                background: "none",
                border: "none",
              }}
            >
              {v}
              {isActive && (
                <div
                  className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full"
                  style={{ backgroundColor: "#f0f0f0" }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Title area */}
      <div className="flex-1">
        <h1
          className="text-xl font-semibold leading-tight text-fg"
          style={{ fontFamily: "var(--font-display)", fontStyle: "italic" }}
        >
          {titles[currentView as View] || titles.home}
        </h1>
        <p className="text-xs" style={{ color: "#6b7280" }}>
          {subtitle[currentView as View] || subtitle.home}
        </p>
      </div>

      {/* Search bar (visible in all views) */}
      <div
        className="flex items-center gap-2 rounded-full px-4 py-2 transition-all duration-200"
        style={{
          backgroundColor: focused ? "rgba(139, 92, 246, 0.12)" : "rgba(255,255,255,0.06)",
          border: `1px solid ${focused ? "rgba(139, 92, 246, 0.4)" : "rgba(255,255,255,0.06)"}`,
          width: focused ? "240px" : "180px",
        }}
      >
        <span style={{ color: focused ? "#a78bfa" : "#6b7280" }}>
          <SearchIcon />
        </span>
        <input
          type="text"
          placeholder="Artists, songs, podcasts"
          value={searchQuery}
          onChange={(e) => {
            onSearchChange(e.target.value);
            if (e.target.value && currentView !== "search") onNavigate("search");
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="bg-transparent outline-none text-sm w-full text-fg placeholder-fg-subtle"
          style={{ color: "#ede9fe" }}
        />
      </div>

      {/* Bell */}
      <button
        style={{
          color: "#6b7280",
          backgroundColor: "rgba(255,255,255,0.05)",
        }}
        className="w-9 h-9 rounded-full flex items-center justify-center hover:text-accent hover:bg-panel transition-all cursor-pointer"
      >
        <BellIcon />
      </button>

      {/* Avatar */}
      <div className="relative">
        <img
          src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=36&h=36&fit=crop"
          alt="User avatar"
          className="w-9 h-9 rounded-full object-cover cursor-pointer"
          style={{ outline: "2px solid rgba(139, 92, 246, 0.4)", outlineOffset: "1px" }}
        />
        <div
          className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2"
          style={{ backgroundColor: "#10b981", borderColor: "#0b0b14" }}
        />
      </div>
    </header>
  );
}
