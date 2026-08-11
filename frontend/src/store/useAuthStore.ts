import { create } from 'zustand';
import { spotifyAuth, spotifyApi } from '../services/spotifyApi';

interface SpotifyUser {
  id: string;
  display_name: string;
  email: string;
  images: { url: string }[];
}

interface AuthState {
  isLoggedIn: boolean;
  user: SpotifyUser | null;
  loading: boolean;

  login: () => void;
  logout: () => void;
  handleCallback: (params: URLSearchParams) => Promise<void>;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: spotifyAuth.isLoggedIn(),
  user: null,
  loading: false,

  login: () => {
    window.location.href = spotifyAuth.loginUrl();
  },

  logout: () => {
    spotifyAuth.clearTokens();
    set({ isLoggedIn: false, user: null });
  },

  handleCallback: async (params: URLSearchParams) => {
    set({ loading: true });
    spotifyAuth.saveTokens(params);
    set({ isLoggedIn: true });
    try {
      const user = await spotifyApi.me();
      set({ user, loading: false });
    } catch {
      set({ loading: false });
    }
    // clean URL
    window.history.replaceState({}, '', '/');
  },

  fetchUser: async () => {
    if (!spotifyAuth.isLoggedIn()) return;
    try {
      const user = await spotifyApi.me();
      set({ user, isLoggedIn: true });
    } catch {
      spotifyAuth.clearTokens();
      set({ isLoggedIn: false, user: null });
    }
  },
}));
