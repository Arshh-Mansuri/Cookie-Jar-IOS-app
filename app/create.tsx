// app/create.tsx
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import {
  colors,
  fonts,
  fontSize,
  spacing,
  borderRadius,
} from "../constants/theme";
import { saveCookie, CookieType } from "../lib/storage";
import { fetchTweetContent, isValidTweetUrl } from "../lib/tweetParser";

type ContentType = "text" | "tweet" | "youtube";

const titleMap: Record<ContentType, string> = {
  text: "Add Affirmation",
  tweet: "Add Tweet",
  youtube: "Add YouTube",
};

export default function Create() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const selectedType: ContentType = (type === "tweet" || type === "youtube") ? type : "text";

  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingTweet, setFetchingTweet] = useState(false);
  const [tweetData, setTweetData] = useState<{
    text: string;
    authorName: string;
    authorUrl: string;
  } | null>(null);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleFetchTweet = async () => {
    if (!url.trim()) {
      Alert.alert("Error", "Please enter a tweet URL");
      return;
    }

    if (!isValidTweetUrl(url)) {
      Alert.alert("Invalid URL", "Please enter a valid Twitter/X tweet URL");
      return;
    }

    setFetchingTweet(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const data = await fetchTweetContent(url);
      if (data) {
        setTweetData({
          text: data.text,
          authorName: data.authorName,
          authorUrl: data.authorUrl,
        });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Alert.alert("Error", "Could not fetch tweet. Please check the URL.");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to fetch tweet content");
    } finally {
      setFetchingTweet(false);
    }
  };

  const handleSave = async () => {
    // Validation
    if (selectedType === "text" && !text.trim()) {
      Alert.alert("Error", "Please enter some text");
      return;
    }

    if (selectedType === "tweet") {
      if (!url.trim()) {
        Alert.alert("Error", "Please enter a tweet URL");
        return;
      }
      if (!tweetData) {
        Alert.alert("Error", "Please fetch the tweet first");
        return;
      }
    }

    if (selectedType === "youtube" && !url.trim()) {
      Alert.alert("Error", "Please enter a YouTube URL");
      return;
    }

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      let result;

      if (selectedType === "text") {
        result = await saveCookie({
          type: "text",
          text: text.trim(),
        });
      } else if (selectedType === "tweet") {
        result = await saveCookie({
          type: "tweet",
          text: tweetData!.text,
          url: url.trim(),
          authorName: tweetData!.authorName,
          authorUrl: tweetData!.authorUrl,
        });
      } else if (selectedType === "youtube") {
        result = await saveCookie({
          type: "youtube",
          text: text.trim() || "YouTube Video",
          url: url.trim(),
        });
      }

      if (result) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.back();
      } else {
        Alert.alert("Error", "Failed to save cookie");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to save cookie");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.title}>{titleMap[selectedType]}</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Input Fields */}
        <View style={styles.inputContainer}>
          {selectedType === "text" && (
            <TextInput
              style={styles.textArea}
              placeholder="Write your affirmation..."
              placeholderTextColor={colors.textMuted}
              value={text}
              onChangeText={setText}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          )}

          {selectedType === "tweet" && (
            <>
              <View style={styles.urlInputRow}>
                <TextInput
                  style={[styles.input, styles.urlInput]}
                  placeholder="Paste tweet URL..."
                  placeholderTextColor={colors.textMuted}
                  value={url}
                  onChangeText={(text) => {
                    setUrl(text);
                    setTweetData(null); // Reset when URL changes
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                />
                <Pressable
                  style={[
                    styles.fetchButton,
                    fetchingTweet && styles.fetchButtonDisabled,
                  ]}
                  onPress={handleFetchTweet}
                  disabled={fetchingTweet}
                >
                  {fetchingTweet ? (
                    <ActivityIndicator size="small" color={colors.text} />
                  ) : (
                    <Text style={styles.fetchButtonText}>Fetch</Text>
                  )}
                </Pressable>
              </View>

              {/* Tweet Preview */}
              {tweetData && (
                <View style={styles.tweetPreview}>
                  <View style={styles.tweetHeader}>
                    <Text style={styles.tweetEmoji}>🐦</Text>
                    <Text style={styles.tweetAuthor}>
                      {tweetData.authorName}
                    </Text>
                  </View>
                  <Text style={styles.tweetText}>{tweetData.text}</Text>
                </View>
              )}
            </>
          )}

          {selectedType === "youtube" && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Paste YouTube URL..."
                placeholderTextColor={colors.textMuted}
                value={url}
                onChangeText={setUrl}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
              <TextInput
                style={[styles.input, { marginTop: spacing.md }]}
                placeholder="Add a note (optional)..."
                placeholderTextColor={colors.textMuted}
                value={text}
                onChangeText={setText}
              />
            </>
          )}
        </View>

        {/* Save Button */}
        <Pressable
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <Text style={styles.saveButtonText}>Save Cookie 🍪</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
    paddingTop: spacing.lg,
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
  inputContainer: {
    marginBottom: spacing.xl,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.regular,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.regular,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 150,
  },
  urlInputRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  urlInput: {
    flex: 1,
  },
  fetchButton: {
    backgroundColor: colors.accent,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  fetchButtonDisabled: {
    opacity: 0.7,
  },
  fetchButtonText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.semiBold,
  },
  tweetPreview: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tweetHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  tweetEmoji: {
    fontSize: 18,
    marginRight: spacing.sm,
  },
  tweetAuthor: {
    color: colors.accent,
    fontSize: fontSize.body,
    fontFamily: fonts.semiBold,
  },
  tweetText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.regular,
    lineHeight: 22,
  },
  saveButton: {
    backgroundColor: colors.accent,
    borderRadius: borderRadius.pill,
    padding: spacing.md,
    alignItems: "center",
    marginBottom: spacing.xxl,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontFamily: fonts.bold,
  },
});
