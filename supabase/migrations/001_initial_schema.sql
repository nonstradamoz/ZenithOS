-- ═══════════════════════════════════════════════════
-- HUMAN OS — Initial Database Schema
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Profiles ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name  TEXT,
  avatar_url    TEXT,
  timezone      TEXT DEFAULT 'UTC',
  personality   JSONB DEFAULT '{}',
  goals         JSONB DEFAULT '[]',
  preferences   JSONB DEFAULT '{}',
  onboarded_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Check-Ins ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.checkins (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mood            INTEGER NOT NULL CHECK (mood BETWEEN 1 AND 10),
  energy          INTEGER NOT NULL CHECK (energy BETWEEN 1 AND 10),
  focus           INTEGER NOT NULL CHECK (focus BETWEEN 1 AND 10),
  stress          INTEGER NOT NULL CHECK (stress BETWEEN 1 AND 10),
  mood_label      TEXT NOT NULL DEFAULT 'neutral',
  context_tags    TEXT[] DEFAULT '{}',
  notes           TEXT DEFAULT '',
  ai_reflection   TEXT,
  checked_in_at   TIMESTAMPTZ DEFAULT NOW(),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Journal Entries ────────────────────────────────
CREATE TABLE IF NOT EXISTS public.journal_entries (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  content         TEXT NOT NULL,
  sentiment_score FLOAT,
  sentiment_label TEXT,
  themes          TEXT[] DEFAULT '{}',
  ai_analysis     JSONB,
  word_count      INTEGER DEFAULT 0,
  is_private      BOOLEAN DEFAULT TRUE,
  written_at      TIMESTAMPTZ DEFAULT NOW(),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Insights ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.insights (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type         TEXT NOT NULL DEFAULT 'pattern',
  category     TEXT NOT NULL DEFAULT 'behavioral',
  title        TEXT NOT NULL,
  body         TEXT NOT NULL,
  confidence   FLOAT DEFAULT 0.5,
  data_window  JSONB,
  is_read      BOOLEAN DEFAULT FALSE,
  generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Timeline Events ────────────────────────────────
CREATE TABLE IF NOT EXISTS public.timeline_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type        TEXT NOT NULL DEFAULT 'milestone',
  category    TEXT NOT NULL DEFAULT 'life',
  title       TEXT NOT NULL,
  description TEXT,
  emotion     TEXT,
  intensity   INTEGER CHECK (intensity BETWEEN 1 AND 10),
  metadata    JSONB DEFAULT '{}',
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════

ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkins        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insights        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only access their own profile
CREATE POLICY "profiles_self" ON public.profiles
  FOR ALL USING (id = auth.uid());

-- Checkins
CREATE POLICY "checkins_self" ON public.checkins
  FOR ALL USING (user_id = auth.uid());

-- Journal entries
CREATE POLICY "journal_self" ON public.journal_entries
  FOR ALL USING (user_id = auth.uid());

-- Insights
CREATE POLICY "insights_self" ON public.insights
  FOR ALL USING (user_id = auth.uid());

-- Timeline events
CREATE POLICY "timeline_self" ON public.timeline_events
  FOR ALL USING (user_id = auth.uid());

-- ═══════════════════════════════════════════════════
-- AUTO-CREATE PROFILE ON SIGNUP
-- ═══════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, timezone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    'UTC'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ═══════════════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_checkins_user_date     ON public.checkins (user_id, checked_in_at DESC);
CREATE INDEX IF NOT EXISTS idx_journal_user_date      ON public.journal_entries (user_id, written_at DESC);
CREATE INDEX IF NOT EXISTS idx_insights_user_date     ON public.insights (user_id, generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_timeline_user_date     ON public.timeline_events (user_id, occurred_at DESC);
