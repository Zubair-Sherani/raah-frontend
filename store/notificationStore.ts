import { create } from 'zustand';

type N = { id: string; message: string; type: string; isRead: boolean; createdAt: string };
type State = {
  unreadCount: number; notifications: N[];
  setUnreadCount: (n: number) => void;
  addNotification: (n: N) => void;
};

export const useNotificationStore = create<State>((set) => ({
  unreadCount: 0,
  notifications: [],
  setUnreadCount: (n) => set({ unreadCount: n }),
  addNotification: (n) => set((s) => ({ notifications: [n, ...s.notifications], unreadCount: s.unreadCount + 1 })),
}));
