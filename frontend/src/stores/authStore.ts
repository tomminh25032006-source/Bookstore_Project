import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LoginResponse, User } from '@/types';
import { safeStorage } from './safeStorage';

interface AuthState {
  token: string | null;
  user: User | null;
  login: (res: LoginResponse) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      login: (res) => set({ token: res.accessToken, user: res.user }),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: 'bookstore-auth', storage: safeStorage },
  ),
);
