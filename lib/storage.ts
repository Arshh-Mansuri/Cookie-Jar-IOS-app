// lib/storage.ts
import { supabase } from "../utils/supabase";
import Purchases from "react-native-purchases";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

export type CookieType = "text" | "tweet" | "youtube";

export interface Cookie {
  id: string;
  user_id: string;
  text: string;
  type: CookieType;
  url?: string;
  author_name?: string;  // For tweets
  author_url?: string;   // For tweets
  created_at: string;
  updated_at: string;
}

// Check if running in Expo Go
const isExpoGo = Constants.appOwnership === "expo";

async function getUserId(): Promise<string> {
  // In production build, use RevenueCat
  if (!isExpoGo) {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      if (customerInfo?.originalAppUserId) {
        return customerInfo.originalAppUserId;
      }
    } catch (e) {
      console.log("RevenueCat not available");
    }
  }

  // In Expo Go or fallback: use AsyncStorage
  let deviceId = await AsyncStorage.getItem("device_id");

  if (!deviceId) {
    deviceId =
      "dev_" +
      Date.now().toString() +
      "_" +
      Math.random().toString(36).slice(2);
    await AsyncStorage.setItem("device_id", deviceId);
  }

  return deviceId;
}

export async function getCookies(type?: CookieType): Promise<Cookie[]> {
  const userId = await getUserId();

  let query = supabase
    .from("cookies")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (type) {
    query = query.eq("type", type);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching cookies:", error);
    return [];
  }

  return data || [];
}

export interface SaveCookieParams {
  text: string;
  type: CookieType;
  url?: string;
  authorName?: string;
  authorUrl?: string;
}

export async function saveCookie(params: SaveCookieParams): Promise<Cookie | null> {
  const userId = await getUserId();

  const { data, error } = await supabase
    .from("cookies")
    .insert({
      user_id: userId,
      text: params.text,
      type: params.type,
      url: params.url,
      author_name: params.authorName,
      author_url: params.authorUrl,
    })
    .select()
    .single();

  if (error) {
    console.error("Error saving cookie:", error);
    return null;
  }

  return data;
}

export async function updateCookie(
  id: string,
  text: string,
  url?: string,
): Promise<Cookie | null> {
  const { data, error } = await supabase
    .from("cookies")
    .update({ text, url })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating cookie:", error);
    return null;
  }

  return data;
}

export async function deleteCookie(id: string): Promise<boolean> {
  const { error } = await supabase.from("cookies").delete().eq("id", id);

  if (error) {
    console.error("Error deleting cookie:", error);
    return false;
  }

  return true;
}

export async function getCookieById(id: string): Promise<Cookie | null> {
  const { data, error } = await supabase
    .from("cookies")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching cookie:", error);
    return null;
  }

  return data;
}

export async function getRandomCookie(): Promise<Cookie | null> {
  const cookies = await getCookies();

  if (cookies.length === 0) return null;

  const randomIndex = Math.floor(Math.random() * cookies.length);
  return cookies[randomIndex];
}