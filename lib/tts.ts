import { supabase } from "../utils/supabase";
import Purchases from "react-native-purchases";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

const isExpoGo = Constants.appOwnership === "expo";

async function getUserId(): Promise<string> {
  if (!isExpoGo) {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      if (customerInfo?.originalAppUserId) {
        return customerInfo.originalAppUserId;
      }
    } catch (e) {
      console.log("RevenueCat not available for TTS user ID");
    }
  }

  let deviceId = await AsyncStorage.getItem("device_id");
  if (!deviceId) {
    deviceId = "dev_" + Date.now().toString() + "_" + Math.random().toString(36).slice(2);
    await AsyncStorage.setItem("device_id", deviceId);
  }
  return deviceId;
}

export async function generateSpeech(text: string, voice: "male" | "female" = "female"): Promise<string> {
  const user_id = await getUserId();

  const { data, error } = await supabase.functions.invoke("generate-speech", {
    body: { text, voice, user_id },
  });

  if (error) {
    console.error("Supabase function error:", error);
    throw new Error(error.message || "Speech generation failed");
  }

  // Handle rate limit response (429 comes back as data, not error, from invoke)
  if (data?.error === "rate_limit") {
    throw new Error(data.message);
  }

  if (!data?.audio) {
    console.error("Unexpected response from generate-speech:", data);
    throw new Error(data?.message || "No audio returned from server");
  }

  return `data:audio/mpeg;base64,${data.audio}`;
}