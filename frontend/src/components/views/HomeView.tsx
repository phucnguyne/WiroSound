import { useEffect, useState } from "react";
import { usePlayerStore } from "../../store/usePlayerStore";
import { musicApi } from "../../services/musicApi";
import type { Song } from "../../types";
import HeroSection from "../HeroSection";
import CardRow from "../CardRow";
import TrackList from "../TrackList";
import QuickAccess from "../QuickAccess";

export default function HomeView() {
  const { nowPlaying: currentSong, isPlaying, playSong: onPlay } = usePlayerStore();
  
  const [featured, setFeatured] = useState<Song | null>(null);
  const [topCharts, setTopCharts] = useState<Song[]>([]);
  const [trendingAlbums, setTrendingAlbums] = useState<any[]>([]);
  const [popularTracks, setPopularTracks] = useState<Song[]>([]);
  const [topArtists, setTopArtists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        const [popTracks, charts, theWeeknd] = await Promise.all([
          musicApi.search("pop", 20),
          musicApi.search("top hits", 8),
          musicApi.search("the weeknd", 1)
        ]);

        if (!mounted) return;

        setPopularTracks(popTracks.slice(0, 6));
        setTopCharts(charts);
        if (theWeeknd.length > 0) {
          setFeatured(theWeeknd[0]);
        }

        // Generate some fake albums and artists from the tracks
        const artistsMap = new Map();
        const albumsMap = new Map();
        
        popTracks.forEach(t => {
          if (!artistsMap.has(t.artist)) {
            artistsMap.set(t.artist, {
              id: t.artist,
              title: t.artist,
              subtitle: "Artist",
              imageUrl: t.imageUrl,
            });
          }
          if (!albumsMap.has(t.album)) {
            albumsMap.set(t.album, {
              id: t.album,
              title: t.album,
              subtitle: t.artist,
              imageUrl: t.imageUrl,
            });
          }
        });

        setTopArtists(Array.from(artistsMap.values()).slice(0, 5));
        setTrendingAlbums(Array.from(albumsMap.values()).slice(0, 5));
      } catch (err) {
        console.error("Failed to fetch home data", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => { mounted = false; };
  }, []);

  const safeCurrentSong = currentSong || featured || popularTracks[0];

  if (loading) {
    return <div className="p-8 text-center" style={{ color: "#b8b8b8" }}>Loading...</div>;
  }

  return (
    <div className="flex flex-col gap-10 pb-28">
      {/* Quick Access — Jump Back In */}
      <QuickAccess />

      {/* Asymmetric top grid: hero (left, wide) + recent tracks (right, narrow) */}
      <div
        className="grid gap-6"
        style={{ gridTemplateColumns: "1fr 300px" }}
      >
        {/* Left: big hero */}
        {featured && (
          <HeroSection
            song={featured}
            isPlaying={isPlaying}
            isActive={safeCurrentSong?.id === featured.id}
            onPlay={onPlay}
          />
        )}

        {/* Right: top charts */}
        <aside
          className="flex flex-col rounded-2xl overflow-hidden"
          style={{
            backgroundColor: "rgba(22,22,28,0.6)",
            border: "1px solid rgba(200,200,200,0.1)",
          }}
        >
          <div className="px-4 pt-4 pb-3 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(200,200,200,0.08)" }}>
            <p
              className="text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace" }}
            >
              Top Charts
            </p>
            <span className="text-[10px]" style={{ color: "#b8b8b8", fontFamily: "'JetBrains Mono', monospace" }}>This Week</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {topCharts.map((s, i) => (
              <div
                key={s.id}
                className="flex items-center gap-3 px-4 py-2.5 cursor-pointer group transition-all"
                style={{
                  borderBottom: "1px solid rgba(200,200,200,0.04)",
                  backgroundColor: safeCurrentSong?.id === s.id ? "rgba(200,200,200,0.07)" : "transparent",
                  borderLeft: safeCurrentSong?.id === s.id ? "2px solid #e2e2e2" : "2px solid transparent",
                }}
                onClick={() => onPlay(s)}
                onMouseEnter={(e) => { if (safeCurrentSong?.id !== s.id) (e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(255,255,255,0.04)"; }}
                onMouseLeave={(e) => { if (safeCurrentSong?.id !== s.id) (e.currentTarget as HTMLDivElement).style.backgroundColor = "transparent"; }}
              >
                <span
                  className="w-5 text-center text-xs shrink-0 font-bold"
                  style={{
                    color: i === 0 ? "#e2e2e2" : i === 1 ? "#b8b8b8" : i === 2 ? "#707070" : "#4a3d28",
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  {i + 1}
                </span>
                <img src={s.imageUrl} alt={s.title} className="w-8 h-8 rounded object-cover shrink-0" style={{ backgroundColor: "#1a1a1e" }} />
                <div className="flex-1 overflow-hidden min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: safeCurrentSong?.id === s.id ? "#e2e2e2" : "#f0f0f0" }}>{s.title}</p>
                  <p className="text-xs truncate" style={{ color: "#b8b8b8" }}>{s.artist}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Trending Albums */}
      <CardRow title="Trending Albums" items={trendingAlbums} />

      {/* Popular tracks + Artist spotlight side by side */}
      <div className="grid gap-10" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <TrackList
          songs={popularTracks}
          title="Popular Right Now"
          showAlbum={false}
        />
        <div>
          <CardRow title="Top Artists" items={topArtists} variant="artist" />
        </div>
      </div>
    </div>
  );
}
