/**
 * Friend Repository
 * Handles all Firestore operations for friend data
 */

import { db } from "@/lib/firebase";
import { Friend, User } from "@/lib/types/firestore";
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  Unsubscribe,
  writeBatch,
  doc,
} from "@react-native-firebase/firestore";
import { getUser } from "./user.repository";

const USERS_COLLECTION = "users";
const FRIENDS_SUBCOLLECTION = "friends";

/**
 * Add a bi-directional friend relationship.
 * Adds friendUid to uid's list, and uid to friendUid's list.
 */
export async function addFriend(uid: string, friendUid: string): Promise<void> {
  const batch = writeBatch(db);

  // Add friendUid to the current user's friend list
  const userFriendRef = collection(db, USERS_COLLECTION, uid, FRIENDS_SUBCOLLECTION);
  batch.set(doc(userFriendRef), { friendUid, createdAt: Date.now() });

  // Add the current user to the friend's friend list
  const friendUserRef = collection(db, USERS_COLLECTION, friendUid, FRIENDS_SUBCOLLECTION);
  batch.set(doc(friendUserRef), { friendUid: uid, createdAt: Date.now() });

  await batch.commit();
}

/**
 * Deletes a bi-directional friend relationship.
 * Removes friendUid from uid's list, and uid from friendUid's list.
 */
export async function deleteFriend(uid: string, friendUid: string): Promise<void> {
  const batch = writeBatch(db);

  // 1. Find and delete the friend from the current user's list
  const userFriendsRef = collection(db, USERS_COLLECTION, uid, FRIENDS_SUBCOLLECTION);
  const q1 = query(userFriendsRef, where("friendUid", "==", friendUid));
  const snapshot1 = await getDocs(q1);
  snapshot1.forEach((doc) => {
    batch.delete(doc.ref);
  });

  // 2. Find and delete the current user from the friend's list
  const friendFriendsRef = collection(db, USERS_COLLECTION, friendUid, FRIENDS_SUBCOLLECTION);
  const q2 = query(friendFriendsRef, where("friendUid", "==", uid));
  const snapshot2 = await getDocs(q2);
  snapshot2.forEach((doc) => {
    batch.delete(doc.ref);
  });

  await batch.commit();
}


/**
 * Get all friends for a user
 */
export async function getFriends(uid: string): Promise<User[]> {
  const friendsRef = collection(db, USERS_COLLECTION, uid, FRIENDS_SUBCOLLECTION);
  const snapshot = await getDocs(friendsRef);

  const friends: User[] = [];
  for (const docSnapshot of snapshot.docs) {
    const data = docSnapshot.data() as Friend;
    const friendUser = await getUser(data.friendUid);
    if (friendUser) {
      friends.push(friendUser);
    }
  }

  return friends;
}

/**
 * Subscribe to friend list updates in real-time
 */
export function subscribeToFriends(
  uid: string,
  callback: (friends: User[]) => void
): Unsubscribe {
  const friendsRef = collection(db, USERS_COLLECTION, uid, FRIENDS_SUBCOLLECTION);

  return onSnapshot(friendsRef, async (snapshot) => {
    const friends: User[] = [];

    for (const docSnapshot of snapshot.docs) {
      const data = docSnapshot.data() as Friend;
      const friendUser = await getUser(data.friendUid);
      if (friendUser) {
        friends.push(friendUser);
      }
    }

    callback(friends);
  });
}

/**
 * Check if a user is a friend
 */
export async function isFriend(uid: string, friendUid: string): Promise<boolean> {
  const friendsRef = collection(db, USERS_COLLECTION, uid, FRIENDS_SUBCOLLECTION);
  const q = query(friendsRef, where("friendUid", "==", friendUid));
  const snapshot = await getDocs(q);
  return !snapshot.empty;
}
