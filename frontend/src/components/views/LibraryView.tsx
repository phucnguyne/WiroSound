import { useState } from "react";
import { usePlayerStore } from "../../store/usePlayerStore";
import { artFor } from "../../utils/art";
import TrackList from "../TrackList";
import type { Song } from "../../types";

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"
    style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }}
  >
    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlayIcon = () => (
  <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

interface SectionProps {
  icon: React.ReactNode;
  label: string;
  meta: string;
  open: boolean;
  onToggle: () => void;
  onPlay?: () => void;
  children: React.ReactNode;
  accentGradient?: string;
  accentColor?: string;
}

function Section({ icon, label, meta, open, onToggle, onPlay, children, accentGradient, accentColor = "#b8b8b8" }: SectionProps) {
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ border: "1px solid rgba(200,200,200,0.15)", backgroundColor: "rgba(20,20,24,0.6)" }}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => e.key === "Enter" && onToggle()}
        className="w-full flex items-center gap-4 px-5 py-4 cursor-pointer transition-all text-left"
        onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(200,200,200,0.05)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "transparent"; }}
      >
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: accentGradient ?? "linear-gradient(135deg, #222228 0%, #1a1a1e 100%)", border: "1px solid rgba(200,200,200,0.22)" }}
        >
          {icon}
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="text-sm font-semibold" style={{ color: "#f0f0f0" }}>{label}</p>
          <p className="text-xs mt-0.5" style={{ color: "#b8b8b8" }}>{meta}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {onPlay && (
            <button
              onClick={(e) => { e.stopPropagation(); onPlay(); }}
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-all"
              style={{ backgroundColor: accentColor, color: "#0e0e10" }}
            >
              <PlayIcon />
            </button>
          )}
          <span style={{ color: "#b8b8b8" }}><ChevronIcon open={open} /></span>
        </div>
      </div>
      {open && (
        <div style={{ borderTop: "1px solid rgba(200,200,200,0.08)" }}>
          {children}
        </div>
      )}
    </div>
  );
}

export default function LibraryView() {
  const { nowPlaying: currentSong, playSong: onPlay, likedSongs, recentlyPlayed } = usePlayerStore();
  const songs = likedSongs.length > 0 ? likedSongs : recentlyPlayed;

  // Derive albums from liked + recently played songs
  const albums = (() => {
    const map = new Map<string, { id: string; title: string; subtitle: string; imageUrl?: string }>();
    for (const s of [...likedSongs, ...recentlyPlayed]) {
      if (s.album && !map.has(s.album)) {
        map.set(s.album, { id: s.album, title: s.album, subtitle: s.artist, imageUrl: s.imageUrl });
      }
    }
    return Array.from(map.values());
  })();

  // Derive artists from liked + recently played songs
  const followingArtists = (() => {
    const map = new Map<string, { id: string; title: string; subtitle: string; imageUrl?: string }>();
    for (const s of [...likedSongs, ...recentlyPlayed]) {
      if (s.artist && !map.has(s.artist)) {
        map.set(s.artist, { id: s.artist, title: s.artist, subtitle: "Artist", imageUrl: s.imageUrl });
      }
    }
    return Array.from(map.values());
  })();

  // Playlists: liked songs + a "Recently Played" playlist if there's history
  const playlists = (() => {
    const list: { id: string; title: string; subtitle: string; imageUrl?: string; songCount: number }[] = [];
    if (likedSongs.length > 0) {
      list.push({ id: "liked", title: "Liked Songs", subtitle: `${likedSongs.length} songs`, imageUrl: undefined, songCount: likedSongs.length });
    }
    if (recentlyPlayed.length > 0) {
      list.push({ id: "recent", title: "Recently Played", subtitle: `${recentlyPlayed.length} songs`, imageUrl: recentlyPlayed[0]?.imageUrl, songCount: recentlyPlayed.length });
    }
    return list;
  })();

  const [open, setOpen] = useState<Record<string, boolean>>({
    likes: true,
    playlists: false,
    albums: false,
    following: false,
    history: true,
  });

  const toggle = (key: string) => setOpen((o) => ({ ...o, [key]: !o[key] }));

  return (
    <div className="flex flex-col gap-4 pb-28">
      {/* Stats bar */}
      <div className="flex items-center gap-8 mb-2">
        {[
          { label: "Saved Tracks", value: likedSongs.length, color: "#e2e2e2" },
          { label: "Playlists", value: playlists.length, color: "#b8b8b8" },
          { label: "Albums", value: albums.length, color: "#e2e2e2" },
          { label: "Following", value: followingArtists.length, color: "#707070" },
        ].map(({ label, value, color }) => (
          <div key={label}>
            <p className="text-2xl font-bold" style={{ color, fontFamily: "'Fraunces', serif" }}>{value}</p>
            <p className="text-xs uppercase tracking-widest mt-0.5" style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace" }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Likes */}
      <Section
        icon={<svg width="18" height="18" fill="#e2e2e2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>}
        label="Likes"
        meta={`Playlist · ${likedSongs.length} songs`}
        open={open.likes}
        onToggle={() => toggle("likes")}
        onPlay={likedSongs.length > 0 ? () => onPlay(likedSongs[0], likedSongs) : undefined}
        accentGradient="linear-gradient(135deg, #242428 0%, #1a1a1e 100%)"
        accentColor="#e2e2e2"
      >
        {likedSongs.length > 0 ? (
          <TrackList songs={likedSongs} title="" showAlbum={true} />
        ) : (
          <div className="p-8 text-center" style={{ color: "#b8b8b8" }}>No saved tracks yet.</div>
        )}
      </Section>

      {/* Playlists */}
      <Section
        icon={<svg width="18" height="18" fill="none" stroke="#b8b8b8" strokeWidth="2" viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><circle cx="3" cy="6" r="1" fill="#b8b8b8" /><circle cx="3" cy="12" r="1" fill="#b8b8b8" /><circle cx="3" cy="18" r="1" fill="#b8b8b8" /></svg>}
        label="Playlists"
        meta={`${playlists.length} playlists`}
        open={open.playlists}
        onToggle={() => toggle("playlists")}
        accentGradient="linear-gradient(135deg, #202026 0%, #18181c 100%)"
        accentColor="#b8b8b8"
      >
        <div>
          {playlists.map((item, i, arr) => (
            <div
              key={item.id}
              className="flex items-center gap-4 px-5 py-3 cursor-pointer group transition-all"
              style={{ borderBottom: i < arr.length - 1 ? "1px solid rgba(200,200,200,0.06)" : "none" }}
              onClick={() => {
                if (item.id === "liked" && likedSongs.length > 0) onPlay(likedSongs[0], likedSongs);
                if (item.id === "recent" && recentlyPlayed.length > 0) onPlay(recentlyPlayed[0], recentlyPlayed);
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(200,200,200,0.05)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "transparent"; }}
            >
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} className="w-10 h-10 rounded-lg object-cover shrink-0" style={{ backgroundColor: "#1a1a1e" }} />
              ) : (
                <div className="w-10 h-10 rounded-lg shrink-0 flex items-center justify-center" style={{ background: "linear-gradient(135deg, #222228, #1a1a1e)", border: "1px solid rgba(200,200,200,0.2)" }}>
                  <svg width="14" height="14" fill="#b8b8b8" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                </div>
              )}
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-semibold truncate" style={{ color: "#f0f0f0" }}>{item.title}</p>
                <p className="text-xs truncate mt-0.5" style={{ color: "#b8b8b8" }}>{item.subtitle}</p>
              </div>
              <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1 rounded-full" style={{ color: "#b8b8b8", border: "1px solid rgba(200,200,200,0.3)", fontFamily: "'JetBrains Mono', monospace" }}>Play</span>
            </div>
          ))}
          {playlists.length === 0 && (
            <div className="p-8 text-center" style={{ color: "#b8b8b8" }}>No playlists yet.</div>
          )}
        </div>
      </Section>

      {/* Albums */}
      <Section
        icon={<svg width="18" height="18" fill="none" stroke="#e2e2e2" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" fill="#e2e2e2" /></svg>}
        label="Albums"
        meta={`${albums.length} saved`}
        open={open.albums}
        onToggle={() => toggle("albums")}
        accentGradient="linear-gradient(135deg, #1e1e24 0%, #16161a 100%)"
        accentColor="#e2e2e2"
      >
        <div className="grid gap-4 p-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))" }}>
          {albums.map((item) => (
            <div key={item.id} className="flex flex-col gap-2 cursor-pointer group">
              <div className="relative rounded-xl overflow-hidden aspect-square" style={{ border: "1px solid rgba(200,200,200,0.1)" }}>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" style={{ backgroundColor: "#1a1a1e" }} />
                ) : (
                  <div className="w-full h-full transition-transform duration-300 group-hover:scale-105" style={{ background: artFor(item.id) }} />
                )}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: "rgba(14,14,16,0.55)" }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: "#b8b8b8", color: "#0e0e10" }}><PlayIcon /></div>
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold truncate" style={{ color: "#f0f0f0" }}>{item.title}</p>
                <p className="text-xs truncate" style={{ color: "#b8b8b8" }}>{item.subtitle}</p>
              </div>
            </div>
          ))}
          {albums.length === 0 && (
            <div className="col-span-full p-8 text-center" style={{ color: "#b8b8b8" }}>No albums yet.</div>
          )}
        </div>
      </Section>

      {/* Following */}
      <Section
        icon={<svg width="18" height="18" fill="none" stroke="#707070" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
        label="Following"
        meta={`${followingArtists.length} artists`}
        open={open.following}
        onToggle={() => toggle("following")}
        accentGradient="linear-gradient(135deg, #1c1c22 0%, #141418 100%)"
        accentColor="#707070"
      >
        <div className="flex flex-col">
          {followingArtists.map((artist, i) => (
            <div
              key={artist.id}
              className="flex items-center gap-4 px-5 py-3 cursor-pointer group transition-all"
              style={{ borderBottom: i < followingArtists.length - 1 ? "1px solid rgba(200,200,200,0.06)" : "none" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(200,200,200,0.05)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "transparent"; }}
            >
              {artist.imageUrl ? (
                <img src={artist.imageUrl} alt={artist.title} className="w-10 h-10 rounded-full object-cover shrink-0" style={{ border: "1px solid rgba(200,200,200,0.18)" }} />
              ) : (
                <div className="w-10 h-10 rounded-full shrink-0" style={{ background: artFor(artist.id), border: "1px solid rgba(200,200,200,0.18)" }} />
              )}
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-semibold truncate" style={{ color: "#f0f0f0" }}>{artist.title}</p>
                <p className="text-xs truncate mt-0.5" style={{ color: "#b8b8b8" }}>{artist.subtitle}</p>
              </div>
              <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1 rounded-full" style={{ color: "#b8b8b8", border: "1px solid rgba(200,200,200,0.3)", fontFamily: "'JetBrains Mono', monospace" }}>View</span>
            </div>
          ))}
          {followingArtists.length === 0 && (
            <div className="p-8 text-center" style={{ color: "#b8b8b8" }}>No artists followed yet.</div>
          )}
        </div>
      </Section>

      {/* History */}
      <Section
        icon={<svg width="18" height="18" fill="none" stroke="#707070" strokeWidth="2" viewBox="0 0 24 24"><polyline points="12 8 12 12 14 14" /><path d="M3.05 11a9 9 0 1 0 .5-4" /><polyline points="3 3 3 7 7 7" /></svg>}
        label="History"
        meta="Recently played"
        open={open.history}
        onToggle={() => toggle("history")}
        accentGradient="linear-gradient(135deg, #1a1a20 0%, #121216 100%)"
        accentColor="#707070"
      >
        {recentlyPlayed.length > 0 ? (
          <div className="flex flex-col">
            {recentlyPlayed.map((entry, i) => (
              <div
                key={`${entry.id}-${i}`}
                className="flex items-center gap-4 px-5 py-3 cursor-pointer group transition-all"
                style={{ borderBottom: i < recentlyPlayed.length - 1 ? "1px solid rgba(200,200,200,0.06)" : "none" }}
                onClick={() => onPlay(entry, recentlyPlayed)}
                onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(200,200,200,0.05)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = "transparent"; }}
              >
                {entry.imageUrl ? (
                  <img src={entry.imageUrl} alt={entry.title} className="w-10 h-10 rounded-lg object-cover shrink-0" style={{ backgroundColor: "#1a1a1e", border: currentSong?.id === entry.id ? "1px solid rgba(200,200,200,0.35)" : "1px solid transparent" }} />
                ) : (
                  <div className="w-10 h-10 rounded-lg shrink-0" style={{ background: artFor(entry.id), border: currentSong?.id === entry.id ? "1px solid rgba(200,200,200,0.35)" : "1px solid transparent" }} />
                )}
                <div className="flex-1 overflow-hidden">
                  <p className="text-sm font-semibold truncate" style={{ color: currentSong?.id === entry.id ? "#e2e2e2" : "#f0f0f0" }}>{entry.title}</p>
                  <p className="text-xs truncate mt-0.5" style={{ color: "#b8b8b8" }}>{entry.artist}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center" style={{ color: "#b8b8b8" }}>No recent history.</div>
        )}
      </Section>
    </div>
  );
}
