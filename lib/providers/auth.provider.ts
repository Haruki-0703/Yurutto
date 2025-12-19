/**
 * Authentication State Management
 * Using Zustand for state management instead of Riverpod
 */

import { create } from "zustand";
import { User } from "@/lib/types/firestore";

export interface AuthState {
  firebaseUser: any | null;
  appUser: User | null;
  loading: boolean;
  error: Error | null;
}

interface AuthActions {
  setFirebaseUser: (user: any | null) => void;
  setAppUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: Error | null) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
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
