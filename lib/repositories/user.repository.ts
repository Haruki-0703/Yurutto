/**
 * User Repository
 * Handles all Firestore operations for user data
 */

import { db } from "@/lib/firebase";
import { User, StatusType } from "@/lib/types/firestore";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  Unsubscribe,
} from "@react-native-firebase/firestore";

const USERS_COLLECTION = "users";

/**
 * Create a new user in Firestore
 */
export async function createUser(uid: string, displayName: string): Promise<User> {
  const now = Date.now();
  const user: User = {
    uid,
    displayName,
    status: "free",
    batteryLevel: 100,
    isCharging: false,
    lastUpdated: now,
    createdAt: now,
  };

  const userRef = doc(db, USERS_COLLECTION, uid);
  await setDoc(userRef, user);

  return user;
}

/**
 * Get user by UID
 */
export async function getUser(uid: string): Promise<User | null> {
  const userRef = doc(db, USERS_COLLECTION, uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data() as User;
}

/**
 * Update user status
 */
export async function updateUserStatus(uid: string, status: StatusType): Promise<void> {
  const userRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(userRef, {
    status,
    lastUpdated: Date.now(),
  });
}

/**
 * Update user battery level
 */
export async function updateUserBattery(
  uid: string,
  batteryLevel: number,
  isCharging: boolean
): Promise<void> {
  const userRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(userRef, {
    batteryLevel,
    isCharging,
    lastUpdated: Date.now(),
  });
}

/**
 * Update user display name
 */
export async function updateUserDisplayName(uid: string, displayName: string): Promise<void> {
  const userRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(userRef, {
    displayName,
    lastUpdated: Date.now(),
  });
}

/**
 * Subscribe to user updates in real-time
 */
export function subscribeToUser(uid: string, callback: (user: User | null) => void): Unsubscribe {
  const userRef = doc(db, USERS_COLLECTION, uid);
  return onSnapshot(userRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as User);
    } else {
      callback(null);
    }
  });
}

/**
 * Get user by display name (for friend search)
 */
export async function searchUserByDisplayName(displayName: string): Promise<User | null> {
  const q = query(
    collection(db, USERS_COLLECTION),
    where("displayName", "==", displayName)
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  return snapshot.docs[0].data() as User;
}

/**
 * Get user by UID (for friend search)
 */
export async function getUserByUid(uid: string): Promise<User | null> {
  return getUser(uid);
}
