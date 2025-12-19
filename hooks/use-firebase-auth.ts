/**
 * Firebase Authentication Hook
 * Manages user authentication state and operations
 */

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import type { FirebaseAuthTypes } from "@react-native-firebase/auth";
import { createUser, getUser } from "@/lib/repositories/user.repository";
import { User } from "@/lib/types/firestore";

interface AuthState {
  firebaseUser: FirebaseAuthTypes.User | null;
  appUser: User | null;
  loading: boolean;
  error: Error | null;
}

export function useFirebaseAuth() {
  const [state, setState] = useState<AuthState>({
    firebaseUser: null,
    appUser: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    // Initialize Firebase and check auth state
    const initializeAuth = async () => {
      try {
        // Sign in anonymously if not already signed in
        if (!auth.currentUser) {
          await auth.signInAnonymously();
        }

        const firebaseUser = auth.currentUser;
        if (firebaseUser) {
          // Check if user exists in Firestore
          let appUser = await getUser(firebaseUser.uid);

          // Create user if doesn't exist
          if (!appUser) {
            const randomNum = Math.floor(Math.random() * 10000);
            const displayName = `User${randomNum}`;
            appUser = await createUser(firebaseUser.uid, displayName);
          }

          setState({
            firebaseUser,
            appUser,
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        setState({
          firebaseUser: null,
          appUser: null,
          loading: false,
          error: error instanceof Error ? error : new Error("Unknown error"),
        });
      }
    };

    initializeAuth();

    // Subscribe to auth state changes
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const appUser = await getUser(firebaseUser.uid);
          setState({
            firebaseUser,
            appUser,
            loading: false,
            error: null,
          });
        } catch (error) {
          setState({
            firebaseUser,
            appUser: null,
            loading: false,
            error: error instanceof Error ? error : new Error("Unknown error"),
          });
        }
      } else {
        setState({
          firebaseUser: null,
          appUser: null,
          loading: false,
          error: null,
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await auth.signOut();
      setState({
        firebaseUser: null,
        appUser: null,
        loading: false,
        error: null,
      });
    } catch (error) {
      setState({
        ...state,
        error: error instanceof Error ? error : new Error("Logout failed"),
      });
    }
  };

  return {
    firebaseUser: state.firebaseUser,
    appUser: state.appUser,
    loading: state.loading,
    error: state.error,
    logout,
  };
}
