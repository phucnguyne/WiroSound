import { useState, useEffect } from "react";
import './index.css';
import TopNav from './components/TopNav';
import PlayerIsland from './components/PlayerIsland';
import HomeView from './components/views/HomeView';
import SearchView from './components/views/SearchView';
import LibraryView from './components/views/LibraryView';
import { usePlayerStore } from './store/usePlayerStore';
import type { ViewName } from './types';

export default function App() {
  const view = usePlayerStore((st) => st.view);

  // Smooth fade + slide transition state
  const [fading, setFading] = useState(false);
  const [displayView, setDisplayView] = useState<ViewName>(view);

  useEffect(() => {
    if (view === displayView) return;
    // Start fade out
    setFading(true);
    const timer = setTimeout(() => {
      setDisplayView(view);
      setFading(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [view, displayView]);

  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{ backgroundColor: "#0e0e10" }}
    >
      {/* Ambient glows */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 100% 50% at 50% -5%, rgba(200,200,200,0.04) 0%, transparent 65%)",
          transition: "background 1.2s ease",
          zIndex: 0,
        }}
      />
      <div
        className="fixed bottom-0 left-0 right-0 h-48 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 80% 100% at 50% 110%, rgba(200,200,200,0.06) 0%, transparent 70%)",
          zIndex: 0,
        }}
      />

      {/* Top navigation */}
      <TopNav />

      {/* Scrollable content with smooth fade+slide transition */}
      <main
        className="flex-1 overflow-y-auto relative z-10"
        style={{
          opacity: fading ? 0 : 1,
          transform: fading ? "translateY(8px)" : "translateY(0)",
          transition: "opacity 0.15s ease, transform 0.15s ease",
        }}
      >
        <div className="mx-auto px-8 pt-8 pb-32" style={{ maxWidth: "1100px" }}>
          {displayView === 'home'    && <HomeView />}
          {displayView === 'search'  && <SearchView />}
          {displayView === 'library' && <LibraryView />}
        </div>
      </main>

      {/* Floating player island */}
      <PlayerIsland />
    </div>
  );
}
