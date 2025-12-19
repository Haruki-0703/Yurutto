/**
 * Authentication State Store (Zustand)
 */

import { create } from "zustand";
import { User } from "@/lib/types/firestore";

interface AuthStore {
  firebaseUser: any | null;
  appUser: User | null;
  loading: boolean;
  error: Error | null;
  setFirebaseUser: (user: any | null) => void;
  setAppUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: Error | null) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  firebaseUser: null,
  appUser: null,
  loading: true,
  error: null,
  setFirebaseUser: (user) => set({ firebaseUser: user }),
  setAppUser: (user) => set({ appUser: user }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      firebaseUser: null,
      appUser: null,
      loading: false,
      error: null,
    }),
}));
