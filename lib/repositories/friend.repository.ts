/**
 * Friend Repository
 * Handles all Firestore operations for friend data
 */

import { db } from "@/lib/firebase";
import { Friend, User } from "@/lib/types/firestore";
import {
  doc,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  query,
  onSnapshot,
  Unsubscribe,
} from "@react-native-firebase/firestore";
import { getUser } from "./user.repository";

const USERS_COLLECTION = "users";
const FRIENDS_SUBCOLLECTION = "friends";

/**
 * Add a friend to user's friend list
 */
export async function addFriend(uid: string, friendUid: string): Promise<void> {
  const friendsRef = collection(db, USERS_COLLECTION, uid, FRIENDS_SUBCOLLECTION);
  await addDoc(friendsRef, {
    friendUid,
    createdAt: Date.now(),
  });
}

/**
 * Remove a friend from user's friend list
 */
export async function removeFriend(uid: string, friendUid: string): Promise<void> {
  const friendsRef = collection(db, USERS_COLLECTION, uid, FRIENDS_SUBCOLLECTION);
  const snapshot = await getDocs(friendsRef);

  snapshot.forEach((docSnapshot: any) => {
    const data = docSnapshot.data() as Friend;
    if (data.friendUid === friendUid) {
      deleteDoc(docSnapshot.ref);
    }
  });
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
  const snapshot = await getDocs(friendsRef);

  return snapshot.docs.some((doc: any) => {
    const data = doc.data() as Friend;
    return data.friendUid === friendUid;
  });
}
