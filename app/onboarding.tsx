import { View, Text, StyleSheet, Pressable } from "react-native";
import {
  colors,
  fonts,
  fontSize,
  spacing,
  borderRadius,
} from "../constants/theme";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import PagerView from "react-native-pager-view";
import { useState, useRef } from "react";

const slides = [
  {
    emoji: "🍪",
    title: "Your Cookie Jar",
    subtitle: "Store what moves you. Revisit when you need it.",
  },
  {
    emoji: "🔥",
    title: "Pull a Cookie",
    subtitle: "When life gets hard, reach in and remind yourself who you are.",
  },
];

export default function Onboarding() {
  const [currentPage, setCurrentPage] = useState(0);
  const pagerRef = useRef<PagerView>(null);

  const handleContinue = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (currentPage < slides.length - 1) {
      pagerRef.current?.setPage(currentPage + 1);
    } else {
      router.replace("/home");
    }
  };

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(e) => setCurrentPage(e.nativeEvent.position)}
      >
        {slides.map((slide, index) => (
          <View key={index} style={styles.slide}>
            <Text style={styles.emoji}>{slide.emoji}</Text>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.subtitle}>{slide.subtitle}</Text>
          </View>
        ))}
      </PagerView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, currentPage === index && styles.dotActive]}
            />
          ))}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={handleContinue}
        >
          <Text style={styles.buttonText}>
            {currentPage < slides.length - 1 ? "Continue" : "Get Started"}
          </Text>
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
  pager: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  emoji: {
    fontSize: 80,
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.hero,
    fontFamily: fonts.bold,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.lg,
    fontFamily: fonts.regular,
    textAlign: "center",
    paddingHorizontal: spacing.lg,
    lineHeight: 26,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.cardLight,
    marginHorizontal: spacing.xs,
  },
  dotActive: {
    backgroundColor: colors.accent,
    width: 24,
  },
  button: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.pill,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontFamily: fonts.semiBold,
  },
});
