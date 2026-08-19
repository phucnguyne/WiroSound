import { useState } from "react";
import { usePlayerStore } from "../store/usePlayerStore";
import { useAuthStore } from "../store/useAuthStore";

type View = "home" | "search" | "library";

const SearchIcon = () => (
  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" strokeLinecap="round" />
  </svg>
);

export default function TopNav() {
  const { view: currentView, setView: onNavigate, searchQuery, setSearchQuery: onSearchChange } = usePlayerStore();
  const { user, logout } = useAuthStore();
  const [searchFocused, setSearchFocused] = useState(false);
  
  const tabs: { key: View; label: string }[] = [
    { key: "home", label: "Home" },
    { key: "search", label: "Search" },
    { key: "library", label: "Library" },
  ];

  return (
    <header
      style={{
        backgroundColor: "rgba(12,12,14,0.92)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(200,200,200,0.1)",
        zIndex: 50,
      }}
      className="shrink-0 flex items-center gap-6 px-8 h-14"
    >
      {/* Logo */}
      <button
        onClick={() => onNavigate("home")}
        className="flex items-center gap-2 shrink-0 cursor-pointer"
      >
        <div
          className="w-6 h-6 rounded flex items-center justify-center"
          style={{ backgroundColor: "#b8b8b8" }}
        >
          <svg width="12" height="12" fill="white" viewBox="0 0 24 24">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
        </div>
        <span
          className="text-base font-bold tracking-tight"
          style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", color: "#f0f0f0" }}
        >
          Auris
        </span>
      </button>

      {/* Tab pills */}
      <nav
        className="flex items-center gap-1 rounded-full p-1"
        style={{ backgroundColor: "rgba(255,255,255,0.04)", border: "1px solid rgba(200,200,200,0.1)" }}
      >
        {tabs.map(({ key, label }) => {
          const active = currentView === key;
          return (
            <button
              key={key}
              onClick={() => onNavigate(key)}
              className="px-4 py-1 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer"
              style={{
                backgroundColor: active ? "#b8b8b8" : "transparent",
                color: active ? "#ffffff" : "#c0c0c0",
                fontWeight: active ? 600 : 400,
              }}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Search input */}
      <div
        className="flex items-center gap-2 rounded-full px-4 py-2 transition-all duration-200"
        style={{
          backgroundColor: searchFocused ? "rgba(200,200,200,0.1)" : "rgba(255,255,255,0.04)",
          border: `1px solid ${searchFocused ? "rgba(200,200,200,0.4)" : "rgba(200,200,200,0.1)"}`,
          width: searchFocused ? "220px" : "164px",
        }}
      >
        <span style={{ color: searchFocused ? "#b8b8b8" : "#b8b8b8" }}>
          <SearchIcon />
        </span>
        <input
          type="text"
          placeholder="Find anything…"
          value={searchQuery}
          onChange={(e) => {
            onSearchChange(e.target.value);
            if (e.target.value) onNavigate("search");
          }}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="bg-transparent outline-none text-sm w-full"
          style={{ color: "#f0f0f0", fontFamily: "'Outfit', sans-serif" }}
        />
      </div>

      {/* Avatar */}
      {user?.picture ? (
        <img
          src={user.picture}
          alt="User"
          onClick={logout}
          title="Logout"
          className="w-8 h-8 rounded-full object-cover cursor-pointer shrink-0"
          style={{ outline: "2px solid rgba(200,200,200,0.35)", outlineOffset: "2px" }}
        />
      ) : (
        <div
          onClick={logout}
          title="Logout"
          className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer shrink-0 text-xs font-bold"
          style={{ backgroundColor: "#1a1a1e", color: "#f0f0f0", outline: "2px solid rgba(200,200,200,0.35)", outlineOffset: "2px" }}
        >
          {user?.name?.charAt(0).toUpperCase() || '♪'}
        </div>
      )}
    </header>
  );
}
