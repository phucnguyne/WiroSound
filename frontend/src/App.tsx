import './index.css';
import { useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Player from './components/Player';
import LoginScreen from './components/LoginScreen';
import HomeView from './components/views/HomeView';
import SearchView from './components/views/SearchView';
import LibraryView from './components/views/LibraryView';
import { usePlayerStore } from './store/usePlayerStore';
import { useAuthStore } from './store/useAuthStore';

export default function App() {
  const view = usePlayerStore((s) => s.view);
  const { isLoggedIn, handleCallback, fetchUser } = useAuthStore();

  useEffect(() => {
    // Handle OAuth callback: /callback?access_token=...&refresh_token=...
    const url = new URL(window.location.href);
   if (url.searchParams.get('access_token')) {
      handleCallback(url.searchParams);
      return;
    }
    // Restore session if token already in localStorage
    if (isLoggedIn) fetchUser();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isLoggedIn) return <LoginScreen />;

  return (
    <div className="sp">
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className="main-content">
          {view === 'home'    && <HomeView />}
          {view === 'search'  && <SearchView />}
          {view === 'library' && <LibraryView />}
        </div>
      </div>
      <Player />
    </div>
  );
}
