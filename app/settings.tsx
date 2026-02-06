import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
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
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

const APP_VERSION = Constants.expoConfig?.version || "1.0.0";
const PRIVACY_POLICY_URL = "https://yourapp.com/privacy"; // Update this
const CONTACT_EMAIL = "support@yourapp.com"; // Update this
const FEATURE_REQUEST_URL = "https://forms.gle/b1XdNBkvV6PwRsrPA";
const BUY_ME_COFFEE_URL = "https://buymeacoffee.com/arsh9898";

export default function Settings() {
  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleClearData = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "Clear All Data",
      "This will delete all your saved cookies. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert("Done", "All local data has been cleared.");
          },
        },
      ],
    );
  };

  const handleRateApp = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Update with your App Store ID when published
    const appStoreUrl = "https://apps.apple.com/app/idYOUR_APP_ID";
    Linking.openURL(appStoreUrl);
  };

  const handlePrivacyPolicy = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(PRIVACY_POLICY_URL);
  };

  const handleContact = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=Cookie Jar App Feedback`);
  };

  const handleFeatureRequest = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(FEATURE_REQUEST_URL);
  };

  const handleBuyMeCoffee = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(BUY_ME_COFFEE_URL);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={handleBack}>
          <Text style={styles.backButton}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Data */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          <Pressable style={styles.menuItem} onPress={handleClearData}>
            <Text style={styles.menuIcon}>🗑️</Text>
            <Text style={[styles.menuText, styles.dangerText]}>
              Clear All Data
            </Text>
          </Pressable>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <Pressable style={styles.menuItem} onPress={handleRateApp}>
            <Text style={styles.menuIcon}>⭐</Text>
            <Text style={styles.menuText}>Rate App</Text>
          </Pressable>
          <Pressable style={styles.menuItem} onPress={handleContact}>
            <Text style={styles.menuIcon}>✉️</Text>
            <Text style={styles.menuText}>Contact Us</Text>
          </Pressable>
          <Pressable style={styles.menuItem} onPress={handleFeatureRequest}>
            <Text style={styles.menuIcon}>💡</Text>
            <Text style={styles.menuText}>Request a Feature</Text>
          </Pressable>
          <Pressable style={styles.menuItem} onPress={handleBuyMeCoffee}>
            <Text style={styles.menuIcon}>☕</Text>
            <Text style={styles.menuText}>Buy Me a Coffee</Text>
          </Pressable>
          <Pressable style={styles.menuItem} onPress={handlePrivacyPolicy}>
            <Text style={styles.menuIcon}>🔒</Text>
            <Text style={styles.menuText}>Privacy Policy</Text>
          </Pressable>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutEmoji}>🍪</Text>
            <Text style={styles.aboutName}>Cookie Jar</Text>
            <Text style={styles.aboutVersion}>Version {APP_VERSION}</Text>
            <Text style={styles.aboutTagline}>
              Store what moves you. Revisit when you need it.
            </Text>
          </View>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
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
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontFamily: fonts.semiBold,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
  },
  menuIcon: {
    fontSize: 20,
    marginRight: spacing.md,
  },
  menuText: {
    color: colors.text,
    fontSize: fontSize.body,
    fontFamily: fonts.medium,
  },
  dangerText: {
    color: "#FF6B6B",
  },
  aboutCard: {
    backgroundColor: colors.card,
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    alignItems: "center",
  },
  aboutEmoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  aboutName: {
    color: colors.text,
    fontSize: fontSize.h3,
    fontFamily: fonts.bold,
    marginBottom: spacing.xs,
  },
  aboutVersion: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontFamily: fonts.regular,
    marginBottom: spacing.md,
  },
  aboutTagline: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    fontFamily: fonts.regular,
    textAlign: "center",
  },
});
