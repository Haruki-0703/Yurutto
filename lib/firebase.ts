/**
 * Firebase Configuration and Initialization for Yurutto
 * 
 * Uses React Native Firebase for better mobile integration
 */

import firebase from "@react-native-firebase/app";
import "@react-native-firebase/auth";
import "@react-native-firebase/firestore";

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "",
};

// Initialize Firebase if not already initialized
let isInitialized = false;

export function initializeFirebase() {
  if (isInitialized) {
    return firebase.app();
  }

  try {
    // Check if Firebase is already initialized
    firebase.app();
    isInitialized = true;
  } catch (error) {
    // Firebase not initialized, initialize it
    firebase.initializeApp(firebaseConfig);
    isInitialized = true;
  }

  return firebase.app();
}

// Export Firebase services
export const auth = firebase.auth();
export const db = firebase.firestore();

export default firebase;
