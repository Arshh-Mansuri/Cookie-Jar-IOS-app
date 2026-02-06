import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  ScrollView,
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
import { useState, useEffect } from "react";
import { getCookieById } from "../lib/storage";

export default function Player() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [cookieText, setCookieText] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    loadCookie();
  }, [id]);

  const loadCookie = async () => {
    if (!id) {
      setIsFetching(false);
      return;
    }
    const cookie = await getCookieById(id);
    setCookieText(cookie?.text || null);
    setIsFetching(false);
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  if (isFetching) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={handleBack}>
          <Text style={styles.backButton}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Your Cookie</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cookieVisual}>
          <Text style={styles.cookieEmoji}>🍪</Text>
        </View>

        <View style={styles.textCard}>
          <Text style={styles.text}>{cookieText}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl * 2,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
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
  scrollView: {
    flex: 1,
  },
  content: {
    alignItems: "center",
    paddingBottom: spacing.xxl * 2,
  },
  cookieVisual: {
    marginBottom: spacing.xl,
    marginTop: spacing.xl,
  },
  cookieEmoji: {
    fontSize: 80,
  },
  textCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    width: "100%",
  },
  text: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontFamily: fonts.regular,
    lineHeight: 28,
    textAlign: "center",
  },
});
