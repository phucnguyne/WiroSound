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
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: !!localStorage.getItem('google_token'),
  user: localStorage.getItem('google_token') 
    ? jwtDecode<any>(localStorage.getItem('google_token')!) 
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

  logout: () => {
    localStorage.removeItem('google_token');
    set({ isLoggedIn: false, user: null });
  }
}));
