/**
 * Friends Screen
 * Display list of friends and their status
 */

import { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Pressable,
  ActivityIndicator,
  FlatList,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useFirebaseAuth } from "@/hooks/use-firebase-auth";
import { useUserStore } from "@/lib/store/user.store";
import { subscribeToFriends, addFriend, deleteFriend } from "@/lib/repositories/friend.repository";
import { getUserByUid } from "@/lib/repositories/user.repository";
import { STATUS_METADATA, User } from "@/lib/types/firestore";

export default function FriendsScreen() {
  const insets = useSafeAreaInsets();
  const { appUser, loading: authLoading } = useFirebaseAuth();
  const { friends, setFriends } = useUserStore();
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [friendIdInput, setFriendIdInput] = useState("");
  const [isAddingFriend, setIsAddingFriend] = useState(false);

  // Subscribe to friends list
  useEffect(() => {
    if (!appUser?.uid) return;

    setIsLoading(true);
    const unsubscribe = subscribeToFriends(appUser.uid, (friendsList) => {
      setFriends(friendsList);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [appUser?.uid, setFriends]);

  const handleAddFriend = async () => {
    if (!appUser?.uid || !friendIdInput.trim()) {
      Alert.alert("エラー", "フレンドのIDを入力してください");
      return;
    }

    try {
      setIsAddingFriend(true);

      // Verify friend exists
      const friendUser = await getUserByUid(friendIdInput.trim());
      if (!friendUser) {
        Alert.alert("エラー", "このIDのユーザーが見つかりません");
        return;
      }

      // Add friend
      await addFriend(appUser.uid, friendIdInput.trim());

      Alert.alert("成功", `${friendUser.displayName}をフレンドに追加しました`);
      setFriendIdInput("");
      setShowAddModal(false);
    } catch (error) {
      console.error("[FriendsScreen] Failed to add friend:", error);
      Alert.alert("エラー", "フレンドの追加に失敗しました");
    } finally {
      setIsAddingFriend(false);
    }
  };

  const handleDeleteFriend = async (friend: User) => {
    if (!appUser?.uid) return;

    Alert.alert(
      `${friend.displayName} を削除`,
      "本当にこのフレンドを削除しますか？この操作は元に戻せません。",
      [
        {
          text: "キャンセル",
          style: "cancel",
        },
        {
          text: "削除",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteFriend(appUser.uid, friend.uid);
              Alert.alert("成功", `${friend.displayName}をフレンドから削除しました`);
            } catch (error) {
              console.error("[FriendsScreen] Failed to delete friend:", error);
              Alert.alert("エラー", "フレンドの削除に失敗しました");
            }
          },
        },
      ]
    );
  };

  if (authLoading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  return (
    <ThemedView
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 20),
          paddingBottom: Math.max(insets.bottom, 20),
          paddingLeft: Math.max(insets.left, 20),
          paddingRight: Math.max(insets.right, 20),
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <ThemedText type="title">フレンド</ThemedText>
        <Pressable
          onPress={() => setShowAddModal(true)}
          style={({ pressed }) => [
            styles.addButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <ThemedText style={styles.addButtonText}>+ フレンドを追加</ThemedText>
        </Pressable>
      </View>

      {/* Friends List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : friends.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ThemedText type="subtitle" style={styles.emptyTitle}>
            フレンドがいません
          </ThemedText>
          <ThemedText type="default" style={styles.emptyDescription}>
            「フレンドを追加」ボタンから友人を追加しましょう
          </ThemedText>
        </View>
      ) : (
        <FlatList
          data={friends}
          keyExtractor={(item) => item.uid}
          renderItem={({ item: friend }) => {
            const statusMeta = STATUS_METADATA[friend.status];
            return (
              <View
                style={[
                  styles.friendCard,
                  { borderLeftColor: statusMeta.color, borderLeftWidth: 4 },
                ]}
              >
                <View style={styles.friendHeader}>
                  <View style={styles.friendInfo}>
                    <ThemedText type="defaultSemiBold" style={styles.friendName}>
                      {friend.displayName}
                    </ThemedText>
                    <ThemedText type="default" style={styles.friendUid}>
                      {friend.uid.substring(0, 12)}...
                    </ThemedText>
                  </View>
                  <View style={styles.friendStatus}>
                    <ThemedText style={styles.statusEmoji}>
                      {statusMeta.emoji}
                    </ThemedText>
                    <ThemedText type="default" style={styles.statusLabel}>
                      {statusMeta.label}
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.friendDetails}>
                  <View style={styles.batteryInfo}>
                    <ThemedText type="default">🔋 バッテリー:</ThemedText>
                    <ThemedText
                      type="defaultSemiBold"
                      style={{
                        color:
                          friend.batteryLevel > 20
                            ? "#4CAF50"
                            : friend.batteryLevel > 10
                              ? "#FF9800"
                              : "#FF6B6B",
                      }}
                    >
                      {friend.batteryLevel}%
                    </ThemedText>
                    {friend.isCharging && (
                      <ThemedText type="default">🔌</ThemedText>
                    )}
                  </View>

                  <ThemedText type="default" style={styles.lastUpdated}>
                    更新: {new Date(friend.lastUpdated).toLocaleTimeString("ja-JP")}
                  </ThemedText>

                  <Pressable
                    onPress={() => handleDeleteFriend(friend)}
                    style={({ pressed }) => [
                      styles.deleteButton,
                      { opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <ThemedText style={styles.deleteButtonText}>削除</ThemedText>
                  </Pressable>
                </View>
              </View>
            );
          }}
          scrollEnabled={false}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Add Friend Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView
            style={[
              styles.modalContent,
              {
                paddingBottom: Math.max(insets.bottom, 20),
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <ThemedText type="title">フレンドを追加</ThemedText>
              <Pressable
                onPress={() => setShowAddModal(false)}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              >
                <ThemedText type="defaultSemiBold">✕</ThemedText>
              </Pressable>
            </View>

            <ThemedView style={styles.modalBody}>
              <ThemedText type="default" style={styles.inputLabel}>
                フレンドのID
              </ThemedText>
              <TextInput
                style={styles.input}
                placeholder="相手のIDを入力"
                placeholderTextColor="rgba(0, 0, 0, 0.3)"
                value={friendIdInput}
                onChangeText={setFriendIdInput}
                editable={!isAddingFriend}
              />
              <ThemedText type="default" style={styles.helpText}>
                相手のIDをコピー＆ペーストしてください
              </ThemedText>

              <View style={styles.modalButtons}>
                <Pressable
                  onPress={() => setShowAddModal(false)}
                  disabled={isAddingFriend}
                  style={({ pressed }) => [
                    styles.cancelButton,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <ThemedText type="defaultSemiBold">キャンセル</ThemedText>
                </Pressable>

                <Pressable
                  onPress={handleAddFriend}
                  disabled={isAddingFriend}
                  style={({ pressed }) => [
                    styles.submitButton,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  {isAddingFriend ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <ThemedText style={styles.submitButtonText}>追加</ThemedText>
                  )}
                </Pressable>
              </View>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  addButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#2196F3",
    borderRadius: 8,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    textAlign: "center",
  },
  emptyDescription: {
    textAlign: "center",
    opacity: 0.6,
  },
  listContent: {
    gap: 12,
  },
  friendCard: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    gap: 12,
  },
  friendHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  friendInfo: {
    flex: 1,
  },
  friendName: {
    fontSize: 16,
  },
  friendUid: {
    fontSize: 12,
    opacity: 0.6,
    fontFamily: "monospace",
  },
  friendStatus: {
    alignItems: "center",
    gap: 4,
  },
  statusEmoji: {
    fontSize: 28,
  },
  statusLabel: {
    fontSize: 12,
  },
  friendDetails: {
    gap: 8,
  },
  batteryInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  lastUpdated: {
    fontSize: 12,
    opacity: 0.6,
  },
  deleteButton: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#FF6B6B",
    borderRadius: 8,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    gap: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalBody: {
    gap: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.2)",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
  },
  helpText: {
    fontSize: 12,
    opacity: 0.6,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
    alignItems: "center",
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#2196F3",
    alignItems: "center",
  },
  submitButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
