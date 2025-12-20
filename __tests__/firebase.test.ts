/**
 * Firebase Configuration Validation Test
 */

import { describe, it, expect } from "vitest";

describe("Firebase Configuration", () => {
  const hasFirebaseConfig = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;

  (hasFirebaseConfig ? it : it.skip)("should have all required environment variables", () => {
    const requiredEnvVars = [
      "EXPO_PUBLIC_FIREBASE_API_KEY",
      "EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN",
      "EXPO_PUBLIC_FIREBASE_PROJECT_ID",
      "EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET",
      "EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
      "EXPO_PUBLIC_FIREBASE_APP_ID",
    ];

    requiredEnvVars.forEach((envVar) => {
      const value = process.env[envVar];
      expect(value, `${envVar} should be defined`).toBeDefined();
      expect(value, `${envVar} should not be empty`).toBeTruthy();
    });
  });

  (hasFirebaseConfig ? it : it.skip)("should have valid Firebase project ID format", () => {
    const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
    expect(projectId).toBeDefined();
    // Firebase project IDs are lowercase alphanumeric with hyphens
    expect(projectId).toMatch(/^[a-z0-9-]+$/);
  });

  (hasFirebaseConfig ? it : it.skip)("should have valid Firebase auth domain format", () => {
    const authDomain = process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN;
    expect(authDomain).toBeDefined();
    // Auth domain should end with .firebaseapp.com
    expect(authDomain).toMatch(/\.firebaseapp\.com$/);
  });

  (hasFirebaseConfig ? it : it.skip)("should have valid Firebase storage bucket format", () => {
    const storageBucket = process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET;
    expect(storageBucket).toBeDefined();
    // Storage bucket should end with .appspot.com or .firebasestorage.app
    expect(storageBucket).toMatch(/\.(appspot\.com|firebasestorage\.app)$/);
  });

  (hasFirebaseConfig ? it : it.skip)("should have valid Firebase messaging sender ID", () => {
    const messagingSenderId = process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
    expect(messagingSenderId).toBeDefined();
    // Messaging sender ID should be numeric
    expect(messagingSenderId).toMatch(/^\d+$/);
  });

  (hasFirebaseConfig ? it : it.skip)("should have valid Firebase API key", () => {
    const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
    expect(apiKey).toBeDefined();
    // API key should be a non-empty string
    expect(apiKey?.length).toBeGreaterThan(0);
  });

  (hasFirebaseConfig ? it : it.skip)("should have valid Firebase app ID", () => {
    const appId = process.env.EXPO_PUBLIC_FIREBASE_APP_ID;
    expect(appId).toBeDefined();
    // App ID should contain colons (format: 1:123456789:web:abc...)
    expect(appId).toContain(":");
  });
});