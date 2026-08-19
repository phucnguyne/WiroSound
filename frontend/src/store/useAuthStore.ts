import { create } from 'zustand';
import { jwtDecode } from 'jwt-decode';

interface GoogleUser {
  id: string;
  name: string;
  email: string;
  picture: string;
}

interface AuthState {
  isLoggedIn: boolean;
  user: GoogleUser | null;
  
  loginSuccess: (credential: string) => void;
  loginGuest: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: !!localStorage.getItem('google_token') || !!localStorage.getItem('guest_token'),
  user: localStorage.getItem('google_token') 
    ? jwtDecode<any>(localStorage.getItem('google_token')!) 
    : localStorage.getItem('guest_token') 
      ? { id: 'guest', name: 'Guest User', email: '', picture: '' }
      : null,

  loginSuccess: (credential: string) => {
    localStorage.setItem('google_token', credential);
    const decoded = jwtDecode<any>(credential);
    
    const user: GoogleUser = {
      id: decoded.sub,
      name: decoded.name,
      email: decoded.email,
      picture: decoded.picture
    };
    
    set({ isLoggedIn: true, user });
  },

  loginGuest: () => {
    localStorage.setItem('guest_token', 'true');
    set({ isLoggedIn: true, user: { id: 'guest', name: 'Guest User', email: '', picture: '' } });
  },

  logout: () => {
    localStorage.removeItem('google_token');
    localStorage.removeItem('guest_token');
    set({ isLoggedIn: false, user: null });
  }
}));
