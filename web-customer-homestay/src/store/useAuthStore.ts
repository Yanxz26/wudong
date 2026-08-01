import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserInfo {
  id: number;
  name: string;
  phone: string;
  avatar?: string;
}

interface AuthState {
  user: UserInfo | null;
  token: string | null;
  isLogin: boolean;
  setUser: (user: UserInfo) => void;
  setToken: (token: string) => void;
  login: (user: UserInfo, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLogin: false,
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token, isLogin: true }),
      login: (user, token) => {
        localStorage.setItem('token', token);
        set({ user, token, isLogin: true });
      },
      logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, isLogin: false });
      },
    }),
    { name: 'customer-auth-store' }
  )
);
