/**
 * Settings Screen
 * User profile and app settings
 */

import { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Pressable,
  ActivityIndicator,
  ScrollView,
  Alert,
  TextInput,
  Clipboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useFirebaseAuth } from "@/hooks/use-firebase-auth";
import { useUserStore } from "@/lib/store/user.store";
import { updateUserDisplayName } from "@/lib/repositories/user.repository";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { appUser, logout, loading: authLoading } = useFirebaseAuth();
  const { currentUser, setCurrentUser } = useUserStore();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(currentUser?.displayName || "");
  const [isSaving, setIsSaving] = useState(false);
  const [showCopyToast, setShowCopyToast] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName);
    }
  }, [currentUser]);

  const handleCopyUid = async () => {
    if (!appUser?.uid) return;

    try {
      await Clipboard.setString(appUser.uid);
      setShowCopyToast(true);
      setTimeout(() => setShowCopyToast(false), 2000);
    } catch (error) {
      Alert.alert("エラー", "UIDのコピーに失敗しました");
    }
  };

  const handleSaveDisplayName = async () => {
    if (!appUser?.uid || !displayName.trim()) {
      Alert.alert("エラー", "表示名を入力してください");
      return;
    }

    try {
      setIsSaving(true);
      await updateUserDisplayName(appUser.uid, displayName.trim());

      if (currentUser) {
        setCurrentUser({
          ...currentUser,
          displayName: displayName.trim(),
          lastUpdated: Date.now(),
        });
      }

      setIsEditing(false);
      Alert.alert("成功", "表示名を更新しました");
    } catch (error) {
      console.error("[SettingsScreen] Failed to save display name:", error);
      Alert.alert("エラー", "表示名の更新に失敗しました");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert("ログアウト", "本当にログアウトしますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "ログアウト",
        style: "destructive",
        onPress: logout,
      },
    ]);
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
      <ThemedText type="title" style={styles.pageTitle}>
        設定
      </ThemedText>

      {/* User Info Section */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">ユーザー情報</ThemedText>

        {/* Display Name */}
        <ThemedView style={styles.settingItem}>
          <ThemedText type="defaultSemiBold">表示名</ThemedText>
          {isEditing ? (
            <View style={styles.editContainer}>
              <TextInput
                style={styles.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="表示名を入力"
                editable={!isSaving}
              />
              <View style={styles.editButtons}>
                <Pressable
                  onPress={() => {
                    setDisplayName(currentUser.displayName);
                    setIsEditing(false);
                  }}
                  disabled={isSaving}
                  style={({ pressed }) => [
                    styles.cancelButton,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <ThemedText type="default">キャンセル</ThemedText>
                </Pressable>
                <Pressable
                  onPress={handleSaveDisplayName}
                  disabled={isSaving}
                  style={({ pressed }) => [
                    styles.saveButton,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  {isSaving ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <ThemedText style={styles.saveButtonText}>保存</ThemedText>
                  )}
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.displayContainer}>
              <ThemedText type="default">{currentUser.displayName}</ThemedText>
              <Pressable
                onPress={() => setIsEditing(true)}
                style={({ pressed }) => [
                  styles.editButton,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <ThemedText style={styles.editButtonText}>編集</ThemedText>
              </Pressable>
            </View>
          )}
        </ThemedView>

        {/* User ID */}
        <ThemedView style={styles.settingItem}>
          <ThemedText type="defaultSemiBold">ユーザーID</ThemedText>
          <View style={styles.uidContainer}>
            <ThemedText type="default" style={styles.uidText}>
              {appUser?.uid}
            </ThemedText>
            <Pressable
              onPress={handleCopyUid}
              style={({ pressed }) => [
                styles.copyButton,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <ThemedText style={styles.copyButtonText}>コピー</ThemedText>
            </Pressable>
          </View>
          {showCopyToast && (
            <ThemedText type="default" style={styles.toastText}>
              ✓ コピーしました
            </ThemedText>
          )}
        </ThemedView>
      </ThemedView>

      {/* Account Section */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">アカウント</ThemedText>

        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <ThemedText style={styles.logoutButtonText}>ログアウト</ThemedText>
        </Pressable>
      </ThemedView>

      {/* App Info Section */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">アプリ情報</ThemedText>

        <View style={styles.infoItem}>
          <ThemedText type="default">アプリ名</ThemedText>
          <ThemedText type="defaultSemiBold">Yurutto</ThemedText>
        </View>

        <View style={styles.infoItem}>
          <ThemedText type="default">バージョン</ThemedText>
          <ThemedText type="defaultSemiBold">1.0.0</ThemedText>
        </View>

        <View style={styles.infoItem}>
          <ThemedText type="default">説明</ThemedText>
          <ThemedText type="default" style={styles.description}>
            位置情報は共有せず、「今のステータス」と「バッテリー残量」だけを親しい友人と共有する、低ストレスなSNS。
          </ThemedText>
        </View>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    gap: 24,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  pageTitle: {
    marginBottom: 8,
  },
  section: {
    gap: 12,
  },
  settingItem: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    gap: 8,
  },
  displayContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  editButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#2196F3",
    borderRadius: 6,
  },
  editButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  editContainer: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.2)",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  editButtons: {
    flexDirection: "row",
    gap: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
    alignItems: "center",
  },
  saveButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#4CAF50",
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  uidContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  uidText: {
    flex: 1,
    fontFamily: "monospace",
    fontSize: 12,
  },
  copyButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#2196F3",
    borderRadius: 6,
  },
  copyButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  toastText: {
    color: "#4CAF50",
    fontSize: 12,
    fontWeight: "600",
  },
  logoutButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#FF6B6B",
    alignItems: "center",
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  infoItem: {
    paddingVertical: 8,
    gap: 4,
  },
  description: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
});
