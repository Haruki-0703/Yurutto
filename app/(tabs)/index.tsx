/**
 * Home Screen - Status Management
 * Main screen where users can change their status and view battery level
 */

import { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Pressable,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useFirebaseAuth } from "@/hooks/use-firebase-auth";
import { useUserStore } from "@/lib/store/user.store";
import { useBatteryMonitor } from "@/lib/services/battery.service";
import {
  STATUS_METADATA,
  StatusType,
  getAllStatuses,
} from "@/lib/types/firestore";
import { updateUserStatus } from "@/lib/repositories/user.repository";
import { subscribeToUser } from "@/lib/repositories/user.repository";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { appUser, loading: authLoading } = useFirebaseAuth();
  const { currentUser, setCurrentUser } = useUserStore();
  const battery = useBatteryMonitor(appUser?.uid || null);
  const [isChangingStatus, setIsChangingStatus] = useState(false);

  // Subscribe to user updates
  useEffect(() => {
    if (!appUser?.uid) return;

    const unsubscribe = subscribeToUser(appUser.uid, (user) => {
      if (user) {
        setCurrentUser(user);
      }
    });

    return () => unsubscribe();
  }, [appUser?.uid, setCurrentUser]);

  // Initialize current user
  useEffect(() => {
    if (appUser && !currentUser) {
      setCurrentUser(appUser);
    }
  }, [appUser, currentUser, setCurrentUser]);

  const handleStatusChange = async (newStatus: StatusType) => {
    if (!appUser?.uid || isChangingStatus) return;

    try {
      setIsChangingStatus(true);

      // Haptic feedback
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Update status in Firestore
      await updateUserStatus(appUser.uid, newStatus);

      // Local update
      setCurrentUser({
        ...currentUser!,
        status: newStatus,
        lastUpdated: Date.now(),
      });
    } catch (error) {
      console.error("[HomeScreen] Failed to change status:", error);
      Alert.alert("エラー", "ステータスの変更に失敗しました");
    } finally {
      setIsChangingStatus(false);
    }
  };

  if (authLoading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!currentUser) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title">ユーザー情報を読み込めません</ThemedText>
      </ThemedView>
    );
  }

  const currentStatusMeta = STATUS_METADATA[currentUser.status];
  const batteryPercent = Math.round(battery.level * 100);

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingTop: Math.max(insets.top, 20),
          paddingBottom: Math.max(insets.bottom, 20),
          paddingLeft: Math.max(insets.left, 20),
          paddingRight: Math.max(insets.right, 20),
        },
      ]}
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title">Yurutto</ThemedText>
        <ThemedText type="defaultSemiBold">ゆるいステータス共有</ThemedText>
      </ThemedView>

      {/* Current Status Display */}
      <ThemedView style={styles.statusDisplayContainer}>
        <ThemedText type="subtitle">現在のステータス</ThemedText>

        <View
          style={[
            styles.statusIconContainer,
            { backgroundColor: currentStatusMeta.color + "20" },
          ]}
        >
          <ThemedText style={styles.statusEmoji}>{currentStatusMeta.emoji}</ThemedText>
          <ThemedText style={styles.statusLabel}>{currentStatusMeta.label}</ThemedText>
        </View>

        <ThemedText type="default" style={styles.statusDescription}>
          {currentStatusMeta.description}
        </ThemedText>
      </ThemedView>

      {/* Status Selection */}
      <ThemedView style={styles.statusSelectionContainer}>
        <ThemedText type="subtitle">ステータスを変更</ThemedText>

        <View style={styles.statusButtonsGrid}>
          {getAllStatuses().map((status) => {
            const meta = STATUS_METADATA[status];
            const isActive = currentUser.status === status;

            return (
              <Pressable
                key={status}
                onPress={() => handleStatusChange(status)}
                disabled={isChangingStatus}
                style={({ pressed }) => [
                  styles.statusButton,
                  {
                    backgroundColor: isActive ? meta.color : meta.color + "40",
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
              >
                <ThemedText style={styles.buttonEmoji}>{meta.emoji}</ThemedText>
                <ThemedText
                  style={[
                    styles.buttonLabel,
                    { color: isActive ? "#fff" : meta.color },
                  ]}
                >
                  {meta.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </ThemedView>

      {/* Battery Display */}
      <ThemedView style={styles.batteryContainer}>
        <ThemedText type="subtitle">バッテリー残量</ThemedText>

        <View style={styles.batteryDisplay}>
          <View style={styles.batteryBar}>
            <View
              style={[
                styles.batteryFill,
                {
                  width: `${batteryPercent}%`,
                  backgroundColor:
                    batteryPercent > 20
                      ? "#4CAF50"
                      : batteryPercent > 10
                        ? "#FF9800"
                        : "#FF6B6B",
                },
              ]}
            />
          </View>
          <ThemedText type="defaultSemiBold" style={styles.batteryPercent}>
            {batteryPercent}%
          </ThemedText>
        </View>

        {battery.isCharging && (
          <ThemedText type="default" style={styles.chargingText}>
            🔌 充電中
          </ThemedText>
        )}

        {battery.isLowPowerMode && (
          <ThemedText type="default" style={styles.lowPowerText}>
            ⚠️ 低電力モード
          </ThemedText>
        )}
      </ThemedView>

      {/* User Info */}
      <ThemedView style={styles.userInfoContainer}>
        <ThemedText type="subtitle">ユーザー情報</ThemedText>
        <ThemedText type="default">
          <ThemedText type="defaultSemiBold">名前: </ThemedText>
          {currentUser.displayName}
        </ThemedText>
        <ThemedText type="default" style={styles.uidText}>
          <ThemedText type="defaultSemiBold">UID: </ThemedText>
          {currentUser.uid.substring(0, 12)}...
        </ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    gap: 24,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    gap: 4,
  },
  statusDisplayContainer: {
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  statusIconContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
    borderRadius: 12,
    gap: 8,
  },
  statusEmoji: {
    fontSize: 64,
  },
  statusLabel: {
    fontSize: 24,
    fontWeight: "600",
  },
  statusDescription: {
    textAlign: "center",
    fontSize: 14,
    opacity: 0.7,
  },
  statusSelectionContainer: {
    gap: 12,
  },
  statusButtonsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statusButton: {
    flex: 1,
    minWidth: "45%",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: "center",
    gap: 8,
  },
  buttonEmoji: {
    fontSize: 32,
  },
  buttonLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  batteryContainer: {
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  batteryDisplay: {
    gap: 12,
  },
  batteryBar: {
    height: 24,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
    borderRadius: 12,
    overflow: "hidden",
  },
  batteryFill: {
    height: "100%",
    borderRadius: 12,
  },
  batteryPercent: {
    textAlign: "center",
    fontSize: 16,
  },
  chargingText: {
    textAlign: "center",
    color: "#2196F3",
    fontSize: 14,
  },
  lowPowerText: {
    textAlign: "center",
    color: "#FF9800",
    fontSize: 14,
  },
  userInfoContainer: {
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  uidText: {
    fontSize: 12,
    opacity: 0.7,
    fontFamily: "monospace",
  },
});
