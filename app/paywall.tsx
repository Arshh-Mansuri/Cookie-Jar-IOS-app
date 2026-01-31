import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  colors,
  fonts,
  fontSize,
  spacing,
  borderRadius,
} from "../constants/theme";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import Constants from "expo-constants";

const isExpoGo = Constants.appOwnership === "expo";

const features = [
  { emoji: "🍪", text: "Unlimited cookies" },
  { emoji: "🎧", text: "Premium AI voices" },
  { emoji: "🐦", text: "Save tweets & videos" },
  { emoji: "🔥", text: "Pull a cookie anytime" },
];

export default function Paywall() {
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">(
    "yearly",
  );
  const [loading, setLoading] = useState(false);

  const handlePurchase = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (isExpoGo) {
      // Skip paywall in Expo Go for testing
      Alert.alert(
        "Expo Go",
        "Purchases don't work in Expo Go. Skipping to home.",
        [{ text: "OK", onPress: () => router.replace("/home") }],
      );
      return;
    }

    setLoading(true);

    try {
      const Purchases = require("react-native-purchases").default;

      const offerings = await Purchases.getOfferings();

      if (!offerings.current) {
        throw new Error("No offerings available");
      }

      const packageToBuy =
        selectedPlan === "yearly"
          ? offerings.current.annual
          : offerings.current.monthly;

      if (!packageToBuy) {
        throw new Error("Package not found");
      }

      const { customerInfo } = await Purchases.purchasePackage(packageToBuy);

      if (customerInfo.entitlements.active["pro"]) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace("/home");
      }
    } catch (error: any) {
      if (!error.userCancelled) {
        Alert.alert("Error", "Purchase failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (isExpoGo) {
      Alert.alert("Expo Go", "Restore not available in Expo Go.");
      return;
    }

    setLoading(true);

    try {
      const Purchases = require("react-native-purchases").default;
      const customerInfo = await Purchases.restorePurchases();

      if (customerInfo.entitlements.active["pro"]) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert("Success", "Your purchase has been restored!", [
          { text: "OK", onPress: () => router.replace("/home") },
        ]);
      } else {
        Alert.alert(
          "No Purchase Found",
          "We couldn't find an active subscription.",
        );
      }
    } catch (error) {
      Alert.alert("Error", "Failed to restore purchases.");
    } finally {
      setLoading(false);
    }
  };

  const yearlySavings = Math.round((1 - 25 / (2.99 * 12)) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.emoji}>🍪</Text>
        <Text style={styles.title}>Unlock Cookie Jar</Text>
        <Text style={styles.subtitle}>Your personal motivation vault</Text>
      </View>

      <View style={styles.features}>
        {features.map((feature, index) => (
          <View key={index} style={styles.featureRow}>
            <Text style={styles.featureEmoji}>{feature.emoji}</Text>
            <Text style={styles.featureText}>{feature.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.plans}>
        <Pressable
          style={[
            styles.planCard,
            selectedPlan === "yearly" && styles.planCardActive,
          ]}
          onPress={() => setSelectedPlan("yearly")}
        >
          <View style={styles.saveBadge}>
            <Text style={styles.saveBadgeText}>SAVE {yearlySavings}%</Text>
          </View>
          <Text style={styles.planName}>Yearly</Text>
          <Text style={styles.planPrice}>$25/year</Text>
          <Text style={styles.planSubtext}>$2.08/month</Text>
        </Pressable>

        <Pressable
          style={[
            styles.planCard,
            selectedPlan === "monthly" && styles.planCardActive,
          ]}
          onPress={() => setSelectedPlan("monthly")}
        >
          <Text style={styles.planName}>Monthly</Text>
          <Text style={styles.planPrice}>$2.99/mo</Text>
          <Text style={styles.planSubtext}>Billed monthly</Text>
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={[styles.purchaseButton, loading && styles.buttonDisabled]}
          onPress={handlePurchase}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <Text style={styles.purchaseButtonText}>
              Start 3-Day Free Trial
            </Text>
          )}
        </Pressable>

        <Text style={styles.trialText}>
          Free for 3 days, then{" "}
          {selectedPlan === "yearly" ? "$25/year" : "$2.99/month"}. Cancel
          anytime.
        </Text>

        <Pressable onPress={handleRestore}>
          <Text style={styles.restoreText}>Restore Purchases</Text>
        </Pressable>
      </View>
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
  header: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  emoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.h1,
    fontFamily: fonts.bold,
    marginBottom: spacing.xs,
    textAlign: "center",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.lg,
    fontFamily: fonts.regular,
    textAlign: "center",
  },
  features: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  featureEmoji: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  featureText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.medium,
  },
  plans: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  planCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.card,
  },
  planCardActive: {
    borderColor: colors.accent,
  },
  saveBadge: {
    position: "absolute",
    top: -10,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  saveBadgeText: {
    color: colors.text,
    fontSize: fontSize.xs,
    fontFamily: fonts.bold,
  },
  planName: {
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.semiBold,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  planPrice: {
    color: colors.text,
    fontSize: fontSize.h3,
    fontFamily: fonts.bold,
  },
  planSubtext: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontFamily: fonts.regular,
    marginTop: spacing.xs,
  },
  footer: {
    marginTop: "auto",
    paddingBottom: spacing.xxl,
  },
  purchaseButton: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.pill,
    alignItems: "center",
    marginBottom: spacing.md,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  purchaseButtonText: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontFamily: fonts.bold,
  },
  trialText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontFamily: fonts.regular,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  restoreText: {
    color: colors.accent,
    fontSize: fontSize.body,
    fontFamily: fonts.medium,
    textAlign: "center",
  },
});
