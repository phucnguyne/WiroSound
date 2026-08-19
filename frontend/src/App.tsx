// The project's React runtime lacks bundled TypeScript declarations.
// Suppress the resulting JSX-runtime diagnostic for this entrypoint.
// @ts-nocheck

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elementName: string]: any;
    }
  }
}

import './index.css';
import TopBar from './components/Topbar';
import PlayerIsland from './components/PlayerIsland';
import HomeView from './components/views/HomeView';
import SearchView from './components/views/SearchView';
import LibraryView from './components/views/LibraryView';
import { usePlayerStore } from './store/usePlayerStore';

export default function App() {
  const view = usePlayerStore((st) => st.view);

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ backgroundColor: "#0e0e10" }}>
      {/* Ambient glows */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 100% 50% at 50% -5%, rgba(200,200,200,0.04) 0%, transparent 65%)",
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
      <TopBar />
      <main className="flex-1 overflow-y-auto relative z-10">
        <div className="mx-auto px-8 pt-8 pb-32" style={{ maxWidth: "1100px" }}>
          {view === 'home'    && <HomeView />}
          {view === 'search'  && <SearchView />}
          {view === 'library' && <LibraryView />}
        </div>
      </main>

      <PlayerIsland />
    </div>
  );
}
