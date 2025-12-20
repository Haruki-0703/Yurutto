/**
 * Cloud Functions for Yurutto
 * 
 * Triggered when a user's battery level is updated
 * Sends FCM notifications to friends if battery is below 10%
 */

import { firestore } from "firebase-functions/v2";
import * as admin from "firebase-admin";

// Initialize Firebase Admin
admin.initializeApp();

const db = admin.firestore();
const messaging = admin.messaging();

/**
 * Triggered when user battery level is updated
 * Sends notification to all friends if battery < 10%
 */
export const onUserBatteryUpdate = firestore.onDocumentWritten(
  "users/{uid}",
  async (event) => {
    const uid = event.params?.uid;
    const newData = event.data?.after?.data();
    const previousData = event.data?.before?.data();

    // Check if battery level changed
    if (!newData || newData.batteryLevel === previousData?.batteryLevel) {
      return;
    }

    const batteryLevel = newData.batteryLevel;
    const displayName = newData.displayName || "Unknown User";

    // Only send notification if battery is below 10%
    if (batteryLevel >= 10) {
      return;
    }

    try {
      // Get all friends of this user
      const friendsSnapshot = await db.collection("users").doc(uid).collection("friends").get();

      if (friendsSnapshot.empty) {
        console.log(`[Battery] User ${uid} has no friends`);
        return;
      }

      // Get FCM tokens for all friends
      const friendUids = friendsSnapshot.docs.map((doc: any) => doc.data().friendUid);

      // Get friend user documents to get FCM tokens
      const friendTokens: string[] = [];

      for (const friendUid of friendUids) {
        const friendDoc = await db.collection("users").doc(friendUid).get();
        if (friendDoc.exists && friendDoc.data?.()?.fcmToken) {
          friendTokens.push(friendDoc.data?.()!.fcmToken);
        }
      }

      if (friendTokens.length === 0) {
        console.log(`[Battery] No FCM tokens found for friends of ${uid}`);
        return;
      }

      // Send notification to all friends
      const message = {
        notification: {
          title: "バッテリー警告",
          body: `${displayName}のバッテリーが${batteryLevel}%になりました`,
        },
        data: {
          userId: uid,
          batteryLevel: batteryLevel.toString(),
          displayName: displayName,
        },
      };

      // Corrected method: sendEach
      const response = await messaging.sendEach(
        friendTokens.map(token => ({
          ...message,
          token,
        }))
      );

      console.log(
        `[Battery] Sent low battery notification to ${response.successCount} friends of ${uid}`
      );

      if (response.failureCount > 0) {
        console.warn(`[Battery] Failed to send to ${response.failureCount} tokens`);
      }
    } catch (error) {
      console.error(`[Battery] Error sending notification for user ${uid}:`, error);
      throw error;
    }
  }
);

/**
 * Triggered when a friend relationship is created
 * Could be used for friend request notifications
 */
export const onFriendAdded = firestore.onDocumentCreated(
  "users/{uid}/friends/{friendDoc}",
  async (event) => {
    const uid = event.params?.uid;
    const friendData = event.data?.data();
    const friendUid = friendData?.friendUid;

    try {
      // Get the user who added the friend
      const userDoc = await db.collection("users").doc(uid).get();
      const userData = userDoc.data();

      if (!userData) {
        console.log(`[Friend] User ${uid} not found`);
        return;
      }

      // Get the friend's FCM token
      const friendDoc = await db.collection("users").doc(friendUid).get();
      const friendUserData = friendDoc.data();

      if (!friendUserData || !friendUserData.fcmToken) {
        console.log(`[Friend] Friend ${friendUid} has no FCM token`);
        return;
      }

      // Send notification
      await messaging.send({
        notification: {
          title: "新しいフレンド",
          body: `${userData.displayName}があなたをフレンドに追加しました`,
        },
        data: {
          userId: uid,
          displayName: userData.displayName,
        },
        token: friendUserData.fcmToken,
      });

      console.log(`[Friend] Sent friend notification to ${friendUid}`);
    } catch (error) {
      console.error(`[Friend] Error sending notification:`, error);
      // Don't throw - this is not critical
    }
  }
);