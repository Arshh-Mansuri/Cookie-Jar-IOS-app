import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
  Linking,
} from "react-native";
import {
  colors,
  fonts,
  fontSize,
  spacing,
  borderRadius,
} from "../constants/theme";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { getRandomCookie } from "../lib/storage";
import { Ionicons } from "@expo/vector-icons";
import { useSubscription } from "../lib/useSubscription";
import Constants from "expo-constants";

const isExpoGo = Constants.appOwnership === "expo";

export default function Home() {
  const { isSubscribed, isLoading } = useSubscription();

  if (!isExpoGo && isLoading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (!isExpoGo && !isSubscribed) {
    router.replace("/paywall");
    return null;
  }

  const handlePullCookie = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const cookie = await getRandomCookie();

    if (!cookie) {
      Alert.alert(
        "Jar is Empty! 🍪",
        "Add some cookies first to pull one out.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Add Cookie",
            onPress: () =>
              router.push({ pathname: "/create", params: { type: "text" } }),
          },
        ],
      );
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (cookie.type === "youtube" && cookie.url) {
      Linking.openURL(cookie.url);
    } else {
      router.push({
        pathname: "/player",
        params: { id: cookie.id },
      });
    }
  };

  const handleCreate = (type: "text" | "tweet" | "youtube") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/create", params: { type } });
  };

  const handleLibrary = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/library");
  };

  const handleSettings = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/settings");
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Your Cookie Jar</Text>
          <Text style={styles.subtitle}>What do you need today?</Text>
        </View>

        {/* Hero CTA */}
        <Pressable
          style={({ pressed }) => [
            styles.cookieButton,
            pressed && styles.cookieButtonPressed,
          ]}
          onPress={handlePullCookie}
        >
          <Text style={styles.cookieEmoji}>🍪</Text>
          <Text style={styles.cookieText}>Pull a Cookie</Text>
          <Text style={styles.cookieSubtext}>Get a random boost</Text>
        </Pressable>

        {/* Add to Jar section */}
        <Text style={styles.sectionLabel}>Add to Jar</Text>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.pressed,
            ]}
            onPress={() => handleCreate("text")}
          >
            <Text style={styles.actionEmoji}>✍️</Text>
            <Text style={styles.actionText}>Text</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.pressed,
            ]}
            onPress={() => handleCreate("tweet")}
          >
            <Text style={styles.actionEmoji}>🐦</Text>
            <Text style={styles.actionText}>Tweet</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.pressed,
            ]}
            onPress={() => handleCreate("youtube")}
          >
            <Text style={styles.actionEmoji}>▶️</Text>
            <Text style={styles.actionText}>Video</Text>
          </Pressable>
        </View>

        {/* Library */}
        <Pressable
          style={({ pressed }) => [
            styles.libraryCard,
            pressed && styles.pressed,
          ]}
          onPress={handleLibrary}
        >
          <View style={styles.libraryContent}>
            <Text style={styles.libraryEmoji}>📚</Text>
            <Text style={styles.libraryText}>Library</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textMuted}
          />
        </Pressable>

        {/* Settings */}
        <Pressable
          style={({ pressed }) => [
            styles.settingsCard,
            pressed && styles.pressed,
          ]}
          onPress={handleSettings}
        >
          <View style={styles.libraryContent}>
            <Ionicons
              name="settings-outline"
              size={22}
              color={colors.textMuted}
            />
            <Text style={styles.settingsText}>Settings</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textMuted}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl * 2,
  },
  header: {
    marginBottom: spacing.xl,
  },
  greeting: {
    color: colors.text,
    fontSize: fontSize.hero,
    fontFamily: fonts.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.lg,
    fontFamily: fonts.regular,
  },
  settingsCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "transparent",
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.sm,
  },
  settingsText: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    fontFamily: fonts.semiBold,
  },
  cookieButton: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: "center",
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cookieButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  cookieEmoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  cookieText: {
    color: colors.text,
    fontSize: fontSize.h2,
    fontFamily: fonts.bold,
    marginBottom: spacing.xs,
  },
  cookieSubtext: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    fontFamily: fonts.regular,
  },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontFamily: fonts.semiBold,
    marginBottom: spacing.md,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  actionCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionEmoji: {
    fontSize: 28,
    marginBottom: spacing.sm,
  },
  actionText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontFamily: fonts.semiBold,
  },
  libraryCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "transparent",
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  libraryContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  libraryEmoji: {
    fontSize: 24,
  },
  libraryText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.semiBold,
  },
  pressed: {
    opacity: 0.8,
  },
});