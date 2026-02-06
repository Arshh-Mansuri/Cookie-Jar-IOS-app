// app/library.tsx
import { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Alert,
  Linking,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import {
  colors,
  fonts,
  fontSize,
  spacing,
  borderRadius,
} from "../constants/theme";
import { getCookies, deleteCookie, Cookie, CookieType } from "../lib/storage";

type TabType = "text" | "tweet" | "youtube";

const tabs: { type: TabType; emoji: string; label: string }[] = [
  { type: "text", emoji: "✍️", label: "Text" },
  { type: "tweet", emoji: "🐦", label: "Tweets" },
  { type: "youtube", emoji: "▶️", label: "Videos" },
];

export default function Library() {
  const [activeTab, setActiveTab] = useState<TabType>("text");
  const [cookies, setCookies] = useState<Cookie[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadCookies();
    }, []),
  );

  const loadCookies = async () => {
    const data = await getCookies();
    setCookies(data);
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleTabChange = (tab: TabType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tab);
  };

  const handlePlay = (item: Cookie) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/player",
      params: { id: item.id },
    });
  };

  const handleOpen = (item: Cookie) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (item.url) {
      Linking.openURL(item.url);
    }
  };

  const handleEdit = (item: Cookie) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/edit",
      params: {
        id: item.id,
        text: item.text,
        type: item.type,
        url: item.url || "",
      },
    });
  };

  const handleDelete = (item: Cookie) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Delete Cookie", "Are you sure you want to delete this?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const success = await deleteCookie(item.id);
          if (success) {
            loadCookies();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        },
      },
    ]);
  };

  const filteredCookies = cookies.filter((c) => c.type === activeTab);

  const renderItem = ({ item }: { item: Cookie }) => (
    <View style={styles.card}>
      {/* Tweet Card */}
      {item.type === "tweet" && (
        <>
          <View style={styles.tweetHeader}>
            <Text style={styles.tweetEmoji}>🐦</Text>
            <Text style={styles.tweetAuthor}>
              {item.author_name || "Tweet"}
            </Text>
          </View>
          <Text style={styles.cardText} numberOfLines={4}>
            {item.text}
          </Text>
        </>
      )}

      {/* Text/YouTube Card */}
      {item.type !== "tweet" && (
        <Text style={styles.cardText} numberOfLines={3}>
          {item.text}
        </Text>
      )}

      {/* Actions */}
      <View style={styles.cardActions}>
        {/* Play button - for text and tweets */}
        {(item.type === "text" || item.type === "tweet") && (
          <Pressable
            style={styles.actionButton}
            onPress={() => handlePlay(item)}
          >
            <Ionicons name="play-circle" size={24} color={colors.accent} />
          </Pressable>
        )}

        {/* Open button - for tweets and youtube */}
        {(item.type === "tweet" || item.type === "youtube") && (
          <Pressable
            style={styles.actionButton}
            onPress={() => handleOpen(item)}
          >
            <Ionicons name="open-outline" size={22} color={colors.accent} />
          </Pressable>
        )}

        {/* Edit button - only for text */}
        {item.type === "text" && (
          <Pressable
            style={styles.actionButton}
            onPress={() => handleEdit(item)}
          >
            <Ionicons name="pencil" size={20} color={colors.textMuted} />
          </Pressable>
        )}

        {/* Delete button - for all */}
        <Pressable
          style={styles.actionButton}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash-outline" size={20} color={colors.error} />
        </Pressable>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>
        {activeTab === "text" ? "✍️" : activeTab === "tweet" ? "🐦" : "▶️"}
      </Text>
      <Text style={styles.emptyText}>
        No{" "}
        {activeTab === "text"
          ? "affirmations"
          : activeTab === "tweet"
            ? "tweets"
            : "videos"}{" "}
        yet
      </Text>
      <Pressable
        style={styles.addButton}
        onPress={() => router.push("/create")}
      >
        <Text style={styles.addButtonText}>Add One</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Library</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.type}
            style={[styles.tab, activeTab === tab.type && styles.tabActive]}
            onPress={() => handleTabChange(tab.type)}
          >
            <Text style={styles.tabEmoji}>{tab.emoji}</Text>
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.type && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={filteredCookies}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl + spacing.lg,
    paddingBottom: spacing.md,
  },
  backButton: {
    padding: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.h2,
    fontFamily: fonts.bold,
  },
  placeholder: {
    width: 40,
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  tabActive: {
    backgroundColor: colors.accent,
  },
  tabEmoji: {
    fontSize: 16,
  },
  tabLabel: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontFamily: fonts.medium,
  },
  tabLabelActive: {
    color: colors.text,
  },
  list: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tweetHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  tweetEmoji: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  tweetAuthor: {
    color: colors.accent,
    fontSize: fontSize.sm,
    fontFamily: fonts.semiBold,
  },
  cardText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.regular,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  cardActions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  actionButton: {
    padding: spacing.xs,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: spacing.xxl * 2,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    fontFamily: fonts.regular,
    marginBottom: spacing.lg,
  },
  addButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  addButtonText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.semiBold,
  },
});
