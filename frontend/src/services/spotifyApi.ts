import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

// ── Axios instance — automatically injects stored access token ──
export const api = axios.create({ baseURL: BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sp_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auto-refresh token on 401 ───────────────────────────────
api.interceptors.response.use(
  (r) => r,
  async (err) => {
    if (err.response?.status === 401) {
      const refreshToken = localStorage.getItem('sp_refresh_token');
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${BASE}/api/auth/refresh`, { refresh_token: refreshToken });
          const newToken = data.data.access_token;
          localStorage.setItem('sp_access_token', newToken);
          err.config.headers.Authorization = `Bearer ${newToken}`;
          return api.request(err.config);
        } catch {
          // refresh failed → clear tokens
          localStorage.removeItem('sp_access_token');
          localStorage.removeItem('sp_refresh_token');
          window.location.href = '/';
        }
      }
    }
    return Promise.reject(err);
  },
);

// ── Auth ────────────────────────────────────────────────────
export const spotifyAuth = {
  loginUrl: () => `${BASE}/api/auth/login`,

  saveTokens(params: URLSearchParams) {
    localStorage.setItem('sp_access_token',  params.get('access_token')  ?? '');
    localStorage.setItem('sp_refresh_token', params.get('refresh_token') ?? '');
    const expiresIn = Number(params.get('expires_in') ?? 3600);
    localStorage.setItem('sp_token_expiry', String(Date.now() + expiresIn * 1000));
  },

  clearTokens() {
    localStorage.removeItem('sp_access_token');
    localStorage.removeItem('sp_refresh_token');
    localStorage.removeItem('sp_token_expiry');
  },

  isLoggedIn: () => !!localStorage.getItem('sp_access_token'),
};

// ── Spotify API calls ────────────────────────────────────────
export const spotifyApi = {
  me: () =>
    api.get('/api/spotify/me').then((r) => r.data.data),

  search: (q: string, type = 'track,playlist', limit = 20) =>
    api.get('/api/spotify/search', { params: { q, type, limit } }).then((r) => r.data.data),

  featured: () =>
    api.get('/api/spotify/featured').then((r) => r.data.data),

  newReleases: () =>
    api.get('/api/spotify/new-releases').then((r) => r.data.data),

  myPlaylists: () =>
    api.get('/api/spotify/playlists').then((r) => r.data.data),

  playlistTracks: (id: string) =>
    api.get(`/api/spotify/playlists/${id}/tracks`).then((r) => r.data.data),

  track: (id: string) =>
    api.get(`/api/spotify/tracks/${id}`).then((r) => r.data.data),

  recommendations: (seedTracks: string) =>
    api
      .get('/api/spotify/recommendations', { params: { seed_tracks: seedTracks, limit: 20 } })
      .then((r) => r.data.data),

  likedTracks: () =>
    api.get('/api/spotify/liked-tracks').then((r) => r.data.data),
};
