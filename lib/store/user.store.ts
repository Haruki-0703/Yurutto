/**
 * User State Store (Zustand)
 */

import { create } from "zustand";
import { User, StatusType } from "@/lib/types/firestore";

interface UserStore {
  currentUser: User | null;
  friends: User[];
  loading: boolean;
  error: Error | null;
  setCurrentUser: (user: User | null) => void;
  setFriends: (friends: User[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: Error | null) => void;
  updateUserStatus: (status: StatusType) => void;
  updateUserBattery: (level: number, isCharging: boolean) => void;
  reset: () => void;
}

export const useUserStore = create<UserStore>((set) => ({
  currentUser: null,
  friends: [],
  loading: false,
  error: null,
  setCurrentUser: (user) => set({ currentUser: user }),
  setFriends: (friends) => set({ friends }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  updateUserStatus: (status) =>
    set((state) => ({
      currentUser: state.currentUser
        ? { ...state.currentUser, status, lastUpdated: Date.now() }
        : null,
    })),
  updateUserBattery: (level, isCharging) =>
    set((state) => ({
      currentUser: state.currentUser
        ? {
            ...state.currentUser,
            batteryLevel: level,
            isCharging,
            lastUpdated: Date.now(),
          }
        : null,
    })),
  reset: () =>
    set({
      currentUser: null,
      friends: [],
      loading: false,
      error: null,
    }),
}));
