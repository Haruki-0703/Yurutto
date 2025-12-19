# Cloud Functions - Yurutto バッテリー通知機能

このドキュメントは、Yurutto用のCloud Functions実装ガイドです。

## セットアップ手順

### 1. Cloud Functions プロジェクトの初期化

```bash
# Firebase CLIをインストール（未インストールの場合）
npm install -g firebase-tools

# Firebaseプロジェクトにログイン
firebase login

# Cloud Functionsプロジェクトを初期化
mkdir yurutto-functions
cd yurutto-functions
firebase init functions
```

### 2. 必要なパッケージをインストール

```bash
cd functions
npm install firebase-admin firebase-functions
```

### 3. Cloud Functions コード

以下のコードを `functions/src/index.ts` に配置してください：

```typescript
/**
 * Cloud Functions for Yurutto
 * 
 * Triggered when a user's battery level is updated
 * Sends FCM notifications to friends if battery is below 10%
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// Initialize Firebase Admin
admin.initializeApp();

const db = admin.firestore();
const messaging = admin.messaging();

/**
 * Triggered when user battery level is updated
 * Sends notification to all friends if battery < 10%
 */
export const onUserBatteryUpdate = functions.firestore
  .document("users/{uid}")
  .onWrite(async (change: any, context: any) => {
    const uid = context.params.uid;
    const newData = change.after.data();
    const previousData = change.before.data();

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
      const friendsSnapshot = await db
        .collection("users")
        .doc(uid)
        .collection("friends")
        .get();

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

      const response = await messaging.sendMulticast({
        ...message,
        tokens: friendTokens,
      });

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
  });

/**
 * Triggered when a friend relationship is created
 * Could be used for friend request notifications
 */
export const onFriendAdded = functions.firestore
  .document("users/{uid}/friends/{friendDoc}")
  .onCreate(async (snap: any, context: any) => {
    const uid = context.params.uid;
    const friendData = snap.data();
    const friendUid = friendData.friendUid;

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
  });
```

### 4. デプロイ

```bash
# Cloud Functions をデプロイ
firebase deploy --only functions
```

## 注意事項

- FCM トークンは、アプリ側で `users/{uid}` ドキュメントの `fcmToken` フィールドに保存する必要があります
- バッテリー通知は、バッテリーレベルが 10% 未満の場合に送信されます
- フレンド追加通知は、フレンドが `fcmToken` を持っている場合のみ送信されます

## Firestore スキーマ更新

Cloud Functions が正常に動作するには、以下のフィールドを `users` ドキュメントに追加してください：

```json
{
  "uid": "user-id",
  "displayName": "User Name",
  "status": "free",
  "batteryLevel": 85,
  "isCharging": false,
  "fcmToken": "FCM_TOKEN_HERE",
  "lastUpdated": 1234567890
}
```

## トラブルシューティング

### 通知が送信されない場合

1. FCM トークンが正しく保存されているか確認
2. Firestore セキュリティルールで Cloud Functions の読み書きが許可されているか確認
3. Firebase プロジェクトで Cloud Messaging が有効になっているか確認

### エラーログを確認

```bash
firebase functions:log
```
