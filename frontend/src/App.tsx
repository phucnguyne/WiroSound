import './index.css';
import s from './App.module.css';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Player from './components/Player';
import HomeView from './components/views/HomeView';
import SearchView from './components/views/SearchView';
import LibraryView from './components/views/LibraryView';
import { usePlayerStore } from './store/usePlayerStore';
import { useAuthStore } from './store/useAuthStore';
import LoginScreen from './components/LoginScreen';

export default function App() {
  const view = usePlayerStore((st) => st.view);
  const isLoggedIn = useAuthStore((st) => st.isLoggedIn);

  if (!isLoggedIn) {
    return <LoginScreen />;
  }

  return (
    <div className={s.shell}>
      <Sidebar />
      <div className={s.main}>
        <Topbar />
        <div className={s.mainContent}>
          {view === 'home'    && <HomeView />}
          {view === 'search'  && <SearchView />}
          {view === 'library' && <LibraryView />}
        </div>
      </div>
      <Player />
    </div>
  );
}
