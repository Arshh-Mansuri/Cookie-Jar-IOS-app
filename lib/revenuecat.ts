// lib/revenuecat.ts
import { Platform } from "react-native";
import Purchases, { LOG_LEVEL } from "react-native-purchases";
import RevenueCatUI, { PAYWALL_RESULT } from "react-native-purchases-ui";

const API_KEYS = {
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || "",
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || "",
};

export async function initRevenueCat() {
  Purchases.setLogLevel(LOG_LEVEL.VERBOSE);

  if (Platform.OS === "ios") {
    await Purchases.configure({ apiKey: API_KEYS.ios });
  } else if (Platform.OS === "android") {
    await Purchases.configure({ apiKey: API_KEYS.android });
  }
}

export async function checkSubscription(): Promise<boolean> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return typeof customerInfo.entitlements.active["pro"] !== "undefined";
  } catch (e) {
    console.error("Error checking subscription:", e);
    return false;
  }
}

export async function presentPaywall(): Promise<boolean> {
  const paywallResult: PAYWALL_RESULT = await RevenueCatUI.presentPaywall();

  switch (paywallResult) {
    case PAYWALL_RESULT.NOT_PRESENTED:
    case PAYWALL_RESULT.ERROR:
    case PAYWALL_RESULT.CANCELLED:
      return false;
    case PAYWALL_RESULT.PURCHASED:
    case PAYWALL_RESULT.RESTORED:
      return true;
    default:
      return false;
  }
}

export async function restorePurchases(): Promise<boolean> {
  try {
    const customerInfo = await Purchases.restorePurchases();
    return typeof customerInfo.entitlements.active["pro"] !== "undefined";
  } catch (e) {
    console.error("Error restoring purchases:", e);
    return false;
  }
}