-- Track TTS usage for rate limiting
create table if not exists tts_usage (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  created_at timestamptz default now() not null
);

-- Index for fast lookups by user + time range
create index idx_tts_usage_user_created on tts_usage (user_id, created_at desc);

-- Auto-delete rows older than 2 days to keep table small
-- (only need 1 day for daily cap, 2 days gives buffer)
-- Run this as a cron job or pg_cron extension:
-- select cron.schedule('cleanup-tts-usage', '0 * * * *', $$delete from tts_usage where created_at < now() - interval '2 days'$$);