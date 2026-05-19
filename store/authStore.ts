import { create } from 'zustand';

export type AuthUser = {
  id: string; email: string; username: string;
  displayName?: string; avatarUrl?: string; orgName?: string;
  role: 'USER' | 'ORGANIZATION' | 'ADMIN' | 'MODERATOR';
};

type State = {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: AuthUser, token: string) => void;
  setAccessToken: (token: string) => void;
  setLoading: (v: boolean) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<State>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  setAuth: (user, token) => set({ user, accessToken: token, isAuthenticated: true }),
  setAccessToken: (token) => set({ accessToken: token, isAuthenticated: true }),
  setLoading: (v) => set({ isLoading: v }),
  clearAuth: () => set({ user: null, accessToken: null, isAuthenticated: false }),
}));
