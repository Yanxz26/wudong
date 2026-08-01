import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AdminUser {
  id: number;
  name: string;
  phone: string;
  avatar?: string;
  role: 'merchant' | 'admin';
}

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  setUser: (user: AdminUser) => void;
  setToken: (token: string) => void;
  login: (user: AdminUser, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      login: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
    }),
    { name: 'admin-auth-store' }
  )
);
