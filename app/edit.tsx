import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  colors,
  fonts,
  fontSize,
  spacing,
  borderRadius,
} from "../constants/theme";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { updateCookie } from "../lib/storage";

export default function Edit() {
  const {
    id,
    text: initialText,
    type,
    url: initialUrl,
  } = useLocalSearchParams<{
    id: string;
    text: string;
    type: string;
    url: string;
  }>();

  const [text, setText] = useState(initialText || "");
  const [url, setUrl] = useState(initialUrl || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!text.trim()) return;

    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const cookie = await updateCookie(id!, text, url || undefined);

    if (cookie) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setSaving(false);
    }
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.header}>
        <Pressable onPress={handleBack}>
          <Text style={styles.backButton}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Edit Cookie</Text>
        <View style={{ width: 50 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.typeIndicator}>
          <Text style={styles.typeEmoji}>
            {type === "text" ? "✍️" : type === "tweet" ? "🐦" : "▶️"}
          </Text>
          <Text style={styles.typeText}>
            {type === "text" ? "Text" : type === "tweet" ? "Tweet" : "Video"}
          </Text>
        </View>

        {(type === "tweet" || type === "youtube") && (
          <TextInput
            style={styles.urlInput}
            placeholder="URL..."
            placeholderTextColor={colors.textMuted}
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            keyboardType="url"
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Your affirmation..."
          placeholderTextColor={colors.textMuted}
          multiline
          value={text}
          onChangeText={setText}
        />
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.saveButton,
          !text.trim() && styles.saveButtonDisabled,
          pressed && text.trim() && styles.pressed,
        ]}
        onPress={handleSave}
        disabled={!text.trim() || saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? "Saving..." : "Save Changes"}
        </Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl * 2,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  backButton: {
    color: colors.accent,
    fontSize: fontSize.body,
    fontFamily: fonts.medium,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.h3,
    fontFamily: fonts.semiBold,
  },
  content: {
    flex: 1,
  },
  typeIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.lg,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignSelf: "flex-start",
  },
  typeEmoji: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  typeText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.medium,
  },
  urlInput: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.regular,
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    color: colors.text,
    fontSize: fontSize.lg,
    fontFamily: fonts.regular,
    minHeight: 150,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.pill,
    alignItems: "center",
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontFamily: fonts.semiBold,
  },
  pressed: {
    opacity: 0.8,
  },
});
