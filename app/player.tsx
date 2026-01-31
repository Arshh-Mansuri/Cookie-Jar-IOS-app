import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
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
import { Audio } from "expo-av";
import { generateSpeech } from "../lib/tts";
import { getCookieById } from "../lib/storage";

export default function Player() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [cookieText, setCookieText] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [voice, setVoice] = useState<"male" | "female">("female");

  useEffect(() => {
    loadCookie();
  }, [id]);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const loadCookie = async () => {
    if (!id) {
      setIsFetching(false);
      return;
    }
    const cookie = await getCookieById(id);
    setCookieText(cookie?.text || null);
    setIsFetching(false);
  };

  const handleBack = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (sound) {
      await sound.unloadAsync();
    }
    router.back();
  };

  const handleVoiceChange = (newVoice: "male" | "female") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setVoice(newVoice);
    if (sound) {
      sound.unloadAsync();
      setSound(null);
      setIsPlaying(false);
    }
  };

  const handlePlay = async () => {
    if (!cookieText) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (isPlaying && sound) {
      await sound.pauseAsync();
      setIsPlaying(false);
      return;
    }

    if (sound) {
      await sound.setPositionAsync(0);
      await sound.playAsync();
      setIsPlaying(true);
      return;
    }

    setIsLoading(true);

    try {
      const audioUri = await generateSpeech(cookieText, voice);

      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUri },
        { shouldPlay: true },
      );

      setSound(newSound);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("Error playing audio:", message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Audio Error", message);
    } finally {
      setIsLoading(false);
    }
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
        <Text style={styles.title}>Now Playing</Text>
        <View style={{ width: 50 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.cookieVisual}>
          <Text style={styles.cookieEmoji}>🍪</Text>
        </View>

        <View style={styles.textCard}>
          <Text style={styles.text}>{cookieText}</Text>
        </View>

        <View style={styles.voiceSelector}>
          <Pressable
            style={[
              styles.voiceButton,
              voice === "female" && styles.voiceButtonActive,
            ]}
            onPress={() => handleVoiceChange("female")}
          >
            <Text style={styles.voiceEmoji}>👩</Text>
            <Text
              style={[
                styles.voiceText,
                voice === "female" && styles.voiceTextActive,
              ]}
            >
              Female
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.voiceButton,
              voice === "male" && styles.voiceButtonActive,
            ]}
            onPress={() => handleVoiceChange("male")}
          >
            <Text style={styles.voiceEmoji}>👨</Text>
            <Text
              style={[
                styles.voiceText,
                voice === "male" && styles.voiceTextActive,
              ]}
            >
              Male
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.playButton,
            pressed && styles.playButtonPressed,
          ]}
          onPress={handlePlay}
          disabled={isLoading || !cookieText}
        >
          {isLoading ? (
            <ActivityIndicator color={colors.text} size="large" />
          ) : (
            <Text style={styles.playIcon}>{isPlaying ? "⏸️" : "▶️"}</Text>
          )}
        </Pressable>

        <Text style={styles.hint}>
          {isLoading
            ? "Generating audio..."
            : isPlaying
              ? "Tap to pause"
              : "Tap to play"}
        </Text>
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
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: spacing.xxl * 2,
  },
  cookieVisual: {
    marginBottom: spacing.xl,
  },
  cookieEmoji: {
    fontSize: 80,
  },
  textCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    width: "100%",
  },
  text: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontFamily: fonts.regular,
    lineHeight: 28,
    textAlign: "center",
  },
  voiceSelector: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  voiceButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.pill,
    borderWidth: 2,
    borderColor: colors.card,
  },
  voiceButtonActive: {
    borderColor: colors.accent,
  },
  voiceEmoji: {
    fontSize: 18,
    marginRight: spacing.xs,
  },
  voiceText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontFamily: fonts.medium,
  },
  voiceTextActive: {
    color: colors.text,
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  playButtonPressed: {
    opacity: 0.8,
  },
  playIcon: {
    fontSize: 32,
  },
  hint: {
    color: colors.textMuted,
    fontSize: fontSize.body,
    fontFamily: fonts.regular,
  },
});