"use strict";
/**
 * Cloud Functions for Yurutto
 *
 * Triggered when a user's battery level is updated
 * Sends FCM notifications to friends if battery is below 10%
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.onFriendAdded = exports.onUserBatteryUpdate = void 0;
const v2_1 = require("firebase-functions/v2");
const admin = __importStar(require("firebase-admin"));
// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();
const messaging = admin.messaging();
/**
 * Triggered when user battery level is updated
 * Sends notification to all friends if battery < 10%
 */
exports.onUserBatteryUpdate = v2_1.firestore.onDocumentWritten("users/{uid}", async (event) => {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const uid = (_a = event.params) === null || _a === void 0 ? void 0 : _a.uid;
    const newData = (_c = (_b = event.data) === null || _b === void 0 ? void 0 : _b.after) === null || _c === void 0 ? void 0 : _c.data();
    const previousData = (_e = (_d = event.data) === null || _d === void 0 ? void 0 : _d.before) === null || _e === void 0 ? void 0 : _e.data();
    // Check if battery level changed
    if (!newData || newData.batteryLevel === (previousData === null || previousData === void 0 ? void 0 : previousData.batteryLevel)) {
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
        const friendUids = friendsSnapshot.docs.map((doc) => doc.data().friendUid);
        // Get friend user documents to get FCM tokens
        const friendTokens = [];
        for (const friendUid of friendUids) {
            const friendDoc = await db.collection("users").doc(friendUid).get();
            if (friendDoc.exists && ((_g = (_f = friendDoc.data) === null || _f === void 0 ? void 0 : _f.call(friendDoc)) === null || _g === void 0 ? void 0 : _g.fcmToken)) {
                friendTokens.push((_h = friendDoc.data) === null || _h === void 0 ? void 0 : _h.call(friendDoc).fcmToken);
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
        const response = await messaging.sendEach(friendTokens.map(token => (Object.assign(Object.assign({}, message), { token }))));
        console.log(`[Battery] Sent low battery notification to ${response.successCount} friends of ${uid}`);
        if (response.failureCount > 0) {
            console.warn(`[Battery] Failed to send to ${response.failureCount} tokens`);
        }
    }
    catch (error) {
        console.error(`[Battery] Error sending notification for user ${uid}:`, error);
        throw error;
    }
});
/**
 * Triggered when a friend relationship is created
 * Could be used for friend request notifications
 */
exports.onFriendAdded = v2_1.firestore.onDocumentCreated("users/{uid}/friends/{friendDoc}", async (event) => {
    var _a, _b;
    const uid = (_a = event.params) === null || _a === void 0 ? void 0 : _a.uid;
    const friendData = (_b = event.data) === null || _b === void 0 ? void 0 : _b.data();
    const friendUid = friendData === null || friendData === void 0 ? void 0 : friendData.friendUid;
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
    }
    catch (error) {
        console.error(`[Friend] Error sending notification:`, error);
        // Don't throw - this is not critical
    }
});
//# sourceMappingURL=index.js.map