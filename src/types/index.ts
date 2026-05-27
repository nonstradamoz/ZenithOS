// Core domain types for Human OS

export type UIMode = 'default' | 'calm' | 'rest' | 'flow' | 'night' | 'recovery'

export type MoodLabel =
  | 'joyful'
  | 'calm'
  | 'anxious'
  | 'focused'
  | 'drained'
  | 'energized'
  | 'sad'
  | 'angry'
  | 'neutral'
  | 'overwhelmed'
  | 'hopeful'
  | 'grateful'

export interface Checkin {
  id: string
  user_id: string
  mood: number          // 1–10
  energy: number        // 1–10
  focus: number         // 1–10
  stress: number        // 1–10
  mood_label: MoodLabel
  context_tags: string[]
  notes: string
  ai_reflection: string | null
  checked_in_at: string
  created_at: string
}

export interface JournalEntry {
  id: string
  user_id: string
  title: string
  content: string
  sentiment_score: number | null   // -1.0 to 1.0
  sentiment_label: string | null   // 'positive' | 'negative' | 'neutral' | 'mixed'
  themes: string[]
  ai_analysis: {
    insights: string[]
    patterns: string[]
    actionable: string[]
  } | null
  word_count: number
  is_private: boolean
  written_at: string
  created_at: string
}

export interface Insight {
  id: string
  user_id: string
  type: 'pattern' | 'burnout_risk' | 'peak_window' | 'recovery' | 'correlation'
  category: 'emotional' | 'productivity' | 'health' | 'behavioral'
  title: string
  body: string
  confidence: number   // 0.0–1.0
  data_window: {
    start_date: string
    end_date: string
    data_points: number
  } | null
  is_read: boolean
  generated_at: string
}

export interface TimelineEvent {
  id: string
  user_id: string
  type: 'milestone' | 'mood_peak' | 'burnout' | 'achievement' | 'habit' | 'memory'
  category: 'life' | 'work' | 'health' | 'emotional' | 'habit'
  title: string
  description: string | null
  emotion: string | null
  intensity: number | null   // 1–10
  metadata: Record<string, unknown>
  occurred_at: string
  created_at: string
}

export interface Profile {
  id: string
  display_name: string
  avatar_url: string | null
  timezone: string
  personality: {
    mbti?: string
    strengths?: string[]
    values?: string[]
  } | null
  goals: Array<{
    id: string
    title: string
    category: string
    deadline?: string
  }>
  preferences: {
    wake_time?: string
    sleep_time?: string
    work_start?: string
    work_end?: string
  } | null
  onboarded_at: string | null
  created_at: string
  updated_at: string
}

export interface BurnoutRisk {
  score: number           // 0.0–1.0
  level: 'low' | 'moderate' | 'high'
  factors: string[]
}

export interface DashboardStats {
  todayCheckin: Checkin | null
  weeklyAvgMood: number
  weeklyAvgEnergy: number
  weeklyAvgFocus: number
  weeklyAvgStress: number
  burnoutRisk: BurnoutRisk
  recentInsights: Insight[]
  moodTrend: Array<{ date: string; mood: number; energy: number; focus: number; stress: number }>
}
