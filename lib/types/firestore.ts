/**
 * Firestore Data Types and Schema Definitions
 */

/**
 * Status type for user's current status
 */
export type StatusType = "free" | "focus" | "sleep" | "busy";

/**
 * Status metadata
 */
export interface StatusMetadata {
  label: string;
  emoji: string;
  color: string;
  description: string;
}

/**
 * User document in Firestore
 */
export interface User {
  uid: string;
  displayName: string;
  status: StatusType;
  batteryLevel: number; // 0-100
  isCharging: boolean;
  lastUpdated: number; // Timestamp in milliseconds
  createdAt: number; // Timestamp in milliseconds
}

/**
 * Friend document in Firestore (sub-collection)
 */
export interface Friend {
  friendUid: string;
  createdAt: number; // Timestamp in milliseconds
}

/**
 * Status definitions with metadata
 */
export const STATUS_METADATA: Record<StatusType, StatusMetadata> = {
  free: {
    label: "ひま",
    emoji: "🏠",
    color: "#4CAF50",
    description: "暇している状態",
  },
  focus: {
    label: "集中",
    emoji: "💻",
    color: "#2196F3",
    description: "集中している状態",
  },
  sleep: {
    label: "寝る",
    emoji: "🌙",
    color: "#9C27B0",
    description: "寝ている状態",
  },
  busy: {
    label: "低電力",
    emoji: "🪫",
    color: "#FF6B6B",
    description: "バッテリー低下中",
  },
};

/**
 * Helper function to get status metadata
 */
export function getStatusMetadata(status: StatusType): StatusMetadata {
  return STATUS_METADATA[status];
}

/**
 * Helper function to get all status types
 */
export function getAllStatuses(): StatusType[] {
  return Object.keys(STATUS_METADATA) as StatusType[];
}
