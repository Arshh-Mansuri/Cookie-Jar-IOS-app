import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const DAILY_LIMIT = 50;
const PER_MINUTE_LIMIT = 5;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const MODEL_ID = "eleven_multilingual_v2";

  const VOICES: Record<string, string> = {
    female: "21m00Tcm4TlvDq8ikWAM", // Rachel
    male: "pNInz6obpgDQGcFmaJgB",   // Adam
  };

  try {
    const { text, voice = "female", user_id } = await req.json();

    if (!text) {
      return jsonResponse({ error: "Text is required" }, 400);
    }

    if (!user_id) {
      return jsonResponse({ error: "User ID is required" }, 400);
    }

    if (!ELEVENLABS_API_KEY) {
      return jsonResponse({ error: "API key not configured" }, 500);
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return jsonResponse({ error: "Database not configured" }, 500);
    }

    // --- Rate limiting ---
    const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Check per-minute limit
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
    const { count: minuteCount, error: minuteError } = await db
      .from("tts_usage")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user_id)
      .gte("created_at", oneMinuteAgo);

    if (minuteError) {
      console.error("Rate limit check failed:", minuteError);
      return jsonResponse({ error: "Rate limit check failed" }, 500);
    }

    if ((minuteCount ?? 0) >= PER_MINUTE_LIMIT) {
      return jsonResponse(
        {
          error: "rate_limit",
          message: "Slow down! You can generate up to 5 per minute. Try again shortly.",
        },
        429,
      );
    }

    // Check daily limit
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const { count: dailyCount, error: dailyError } = await db
      .from("tts_usage")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user_id)
      .gte("created_at", startOfDay.toISOString());

    if (dailyError) {
      console.error("Daily limit check failed:", dailyError);
      return jsonResponse({ error: "Rate limit check failed" }, 500);
    }

    if ((dailyCount ?? 0) >= DAILY_LIMIT) {
      return jsonResponse(
        {
          error: "rate_limit",
          message: "You've reached your daily limit of 50 generations. Come back tomorrow!",
        },
        429,
      );
    }

    // --- Generate speech ---
    const voiceId = VOICES[voice] || VOICES.female;

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          model_id: MODEL_ID,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      return jsonResponse({ error: "TTS failed", details: errorText }, 500);
    }

    // --- Log usage (only after successful generation) ---
    await db.from("tts_usage").insert({ user_id });

    const audioBuffer = await response.arrayBuffer();
    const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));

    return jsonResponse({ audio: base64Audio });
  } catch (error) {
    return jsonResponse({ error: String(error) }, 500);
  }
});