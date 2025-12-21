import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function OAuthCallback() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<"processing" | "success" | "error">("processing");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      console.log("[OAuth] Callback handler triggered");
      try {
        // Firebase Anonymous Authentication is already handled in app/_layout.tsx
        // This callback is not needed for Firebase
        setStatus("success");
        console.log("[OAuth] Redirecting to home...");
        setTimeout(() => {
          router.replace("/(tabs)");
        }, 1000);
      } catch (error) {
        console.error("[OAuth] Callback error:", error);
        setStatus("error");
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to complete authentication",
        );
      }
    };

    handleCallback();
  }, [router]);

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
      {status === "processing" && (
        <>
          <ActivityIndicator size="large" />
          <ThemedText style={styles.text}>Completing authentication...</ThemedText>
        </>
      )}
      {status === "success" && (
        <>
          <ThemedText style={styles.text}>Authentication successful!</ThemedText>
          <ThemedText style={styles.text}>Redirecting...</ThemedText>
        </>
      )}
      {status === "error" && (
        <>
          <ThemedText type="subtitle" style={styles.errorText}>
            Authentication failed
          </ThemedText>
          <ThemedText style={styles.text}>{errorMessage}</ThemedText>
        </>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  text: {
    marginTop: 16,
    textAlign: "center",
  },
  errorText: {
    color: "#ff4444",
    marginBottom: 8,
  },
});
