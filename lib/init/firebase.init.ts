/**
 * Firebase Initialization
 */

import { initializeFirebase } from "@/lib/firebase";

let isInitialized = false;

export async function initFirebase() {
  if (isInitialized) {
    return;
  }

  try {
    initializeFirebase();
    isInitialized = true;
    console.log("[Firebase] Initialized successfully");
  } catch (error) {
    console.error("[Firebase] Initialization failed:", error);
    throw error;
  }
}
