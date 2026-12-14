# Zenith — Life Intelligence System (ZenithOS)

> **Your intelligent life companion. Understand yourself at a systems level.**

**Zenith** (also referred to as **Human OS** / **ZenithOS**) is an AI-powered personal behavioral analytics and mental wellness platform built with **Next.js**, **Supabase**, and **Google Gemini**. It helps users track their daily emotional and cognitive states, detect burnout risk early using a multi-factor mathematical model, analyze journal entries for sentiment and themes, and interact with a context-aware AI companion.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement & Solution](#problem-statement--solution)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Burnout Risk Detection Model](#burnout-risk-detection-model)
- [Database Schema & Security](#database-schema--security)
- [API Routes](#api-routes)
- [Project Structure](#project-structure)
- [Getting Started (Local Setup)](#getting-started-local-setup)
- [College Project Presentation (PPT) Guide](#college-project-presentation-ppt-guide)
- [Future Enhancements](#future-enhancements)

---

## Project Overview

Modern students and professionals often experience burnout, declining focus, and emotional fatigue without noticing the gradual patterns leading up to them. Traditional habit trackers or mood apps only log isolated numbers—they rarely connect **mood**, **energy**, **focus**, **stress**, and **personal reflections** into actionable intelligence.

**Zenith** treats personal well-being as an observable system:
1. **Low-friction data capture** through conversational AI check-ins and private journaling.
2. **Quantitative behavioral analytics** to compute 14-day trends, peak focus windows, and burnout risk scores.
3. **Qualitative AI synthesis** via Google Gemini for personalized reflections, journal sentiment/theme extraction, 30-day pattern discovery, and a context-aware companion chat.
4. **Adaptive UI** that shifts visual ambiance (`default`, `calm`, `rest`, `flow`, `night`) based on the user's current state and time of day.

---

## Problem Statement & Solution

| Aspect | Traditional Trackers | Zenith (ZenithOS) |
| :--- | :--- | :--- |
| **Input Friction** | Repetitive manual forms & sliders | Natural-language conversational check-ins parsed by AI into structured metrics |
| **Burnout Awareness** | Reactive (noticed only after exhaustion) | Proactive multi-factor burnout risk scoring (`low`, `moderate`, `high`) |
| **Journaling** | Static text storage | Automated sentiment scoring (`-1.0` to `1.0`), theme extraction, and actionable takeaways |
| **AI Assistance** | Generic chatbot responses | Companion grounded in the user's recent check-ins, insights, and chat history |
| **Privacy** | Often opaque | Supabase PostgreSQL with strict Row Level Security (RLS) per user |

---

## Key Features

- **Intelligence Dashboard (`/dashboard`)**
  - Displays today's check-in summary, weekly averages (Mood, Energy, Focus, Stress), 14-day multi-metric trend charts (`Recharts`), Burnout Risk Indicator, AI Reflection Card, and recent behavioral insights.
- **Conversational Daily Check-In (`/checkin`)**
  - Users describe their day in plain English; Gemini parses the message into structured metrics (`mood`, `energy`, `focus`, `stress` on a 1–10 scale, `mood_label`, and `context_tags`) and generates a warm 2–3 sentence personalized reflection.
- **AI-Analyzed Journal (`/journal`)**
  - Private journaling with automated sentiment analysis (`sentiment_score`, `sentiment_label`), recurring `themes`, `insights`, and `actionable` recommendations.
- **Behavioral Insights Engine (`/insights`)**
  - Analyzes up to 30 days of check-in data to surface typed insights (`pattern`, `burnout_risk`, `peak_window`, `recovery`, `correlation`) with confidence scores, plus hourly **Peak Focus Window** detection.
- **Context-Aware AI Companion (`/chat`)**
  - Persistent conversational companion backed by the user's last 3 days of check-ins, top 5 recent insights, and recent conversation history.
- **Life Timeline (`/timeline`)**
  - Chronological log of life milestones, mood peaks, burnout episodes, achievements, habits, and memories with emotion and intensity metadata.
- **Adaptive UI Modes (`useUIStore`)**
  - Automatically adapts the interface mode (`night`, `calm`, `rest`, `flow`, `default`) based on current hour, stress level (`>= 8`), energy (`<= 3`), and focus (`>= 8`).
- **Profile & PWA Support (`/profile`)**
  - Stores user timezone, personality attributes, personal goals, and daily schedule preferences (`wake_time`, `sleep_time`, `work_start`, `work_end`), with Progressive Web App (`manifest.ts`) support.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript 5 |
| **Styling & UI** | Tailwind CSS v4, Framer Motion, Lucide React, Glassmorphism UI |
| **Data Visualization** | Recharts |
| **State & Forms** | Zustand, React Hook Form, Zod |
| **Backend & Database** | Next.js Route Handlers, Supabase (PostgreSQL, Auth, Row Level Security) |
| **AI / LLM** | Google Gemini API via `@google/genai` (`gemini-3.8-flash` & `gemini-3.5-flash-lite`) |

---

## System Architecture

```mermaid
flowchart LR
    U["User (Browser / PWA)"] -->|"Auth & Pages"| N["Next.js 16 App Router"]
    N -->|"Zustand UI Store"| UI["Adaptive UI Modes (calm / flow / rest / night)"]
    N -->|"API Routes (/api/*)"| API["Next.js Route Handlers"]
    API -->|"SQL + RLS Auth"| SB["Supabase (PostgreSQL & Auth)"]
    API -->|"Prompts & Context"| GM["Google Gemini (@google/genai)"]
    API -->|"14-Day Check-ins"| BA["Burnout & Trend Analytics Engine"]
    BA -->|"Risk Score & Peak Window"| N
```

---

## Burnout Risk Detection Model

Located in `src/lib/analytics/burnout.ts`, Zenith computes a normalized burnout risk score (`0.0` to `1.0`) across the user's last 14 check-ins (requiring at least 3 check-ins) using four weighted behavioral signals:

| Signal | Metric Used | Weight | Triggered Factor |
| :--- | :--- | :---: | :--- |
| **Exhaustion** | Declining `energy` trend | `0.35` | `energy_declining` |
| **Detachment** | Low `mood` variance (emotional flatness) | `0.25` | `emotional_flatness` |
| **Inefficacy** | Declining `focus` trend | `0.20` | `focus_declining` |
| **Sustained Stress** | Average `stress` above midpoint (`> 5`) | `0.20` | `sustained_stress` |

**Risk Classification Thresholds:**
- **Low Risk:** `score <= 0.35`
- **Moderate Risk:** `0.35 < score <= 0.65`
- **High Risk:** `score > 0.65`

---

## Database Schema & Security

Defined in `supabase/migrations/001_initial_schema.sql` and `supabase/migrations/002_companion_messages.sql`:

| Table | Purpose |
| :--- | :--- |
| `profiles` | User profile, timezone, personality JSON, goals, and schedule preferences (auto-created on signup via DB trigger) |
| `checkins` | Daily mood, energy, focus, stress (1–10), `mood_label`, `context_tags`, notes, and `ai_reflection` |
| `journal_entries` | Private journal text, `sentiment_score`, `sentiment_label`, `themes`, and structured `ai_analysis` |
| `insights` | AI-generated behavioral insights (`type`, `category`, `title`, `body`, `confidence`, `data_window`) |
| `timeline_events` | Life milestones, mood peaks, burnout events, achievements, habits, and memories |
| `companion_messages` | Persistent `user` and `assistant` chat history for the AI Companion |

All tables enforce **Row Level Security (RLS)** so authenticated users can only read and write their own records (`auth.uid() = user_id`).

---

## API Routes

| Endpoint | Purpose |
| :--- | :--- |
| `POST /api/checkin/parse` | Parses natural-language check-in messages into structured metrics and conversational follow-ups |
| `POST /api/reflections/generate` | Generates a 2–3 sentence personalized AI reflection from the check-in and 7-day baseline |
| `POST /api/journal/analyze` | Evaluates a journal entry for sentiment, themes, insights, and actionable steps |
| `POST /api/insights/analyze` | Runs 30-day behavioral pattern analysis and stores structured insights |
| `POST /api/chat` | Handles AI Companion chat with 3-day check-in, insight, and chat history context |
| `GET /api/chat/history` | Retrieves stored companion conversation history |
| `GET /auth/callback` | Handles Supabase OAuth/email authentication callbacks |

---

## Project Structure

```text
ZenithOS/
├── public/                        # Static assets & PWA icons
├── supabase/migrations/           # PostgreSQL schema & RLS policies
│   ├── 001_initial_schema.sql
│   └── 002_companion_messages.sql
└── src/
    ├── app/
    │   ├── (auth)/                # Login & Signup pages
    │   ├── (app)/                 # Authenticated app pages
    │   │   ├── dashboard/         # Main analytics & reflection dashboard
    │   │   ├── checkin/           # Conversational daily check-in
    │   │   ├── journal/           # AI-analyzed journaling
    │   │   ├── insights/          # Behavioral patterns & peak focus
    │   │   ├── chat/              # Context-aware AI companion
    │   │   ├── timeline/          # Life events & milestones
    │   │   └── profile/           # User preferences & goals
    │   └── api/                   # Next.js backend API route handlers
    ├── components/                # Analytics, dashboard, navigation & glass UI
    ├── lib/
    │   ├── analytics/burnout.ts   # Burnout risk, mood trend & peak window logic
    │   ├── gemini/client.ts       # Google Gemini SDK client configuration
    │   ├── openai/prompts.ts      # Structured AI prompt builders
    │   └── supabase/              # Browser, server & middleware Supabase clients
    ├── stores/ui.store.ts         # Zustand adaptive UI mode state
    └── types/index.ts             # Core TypeScript domain interfaces
```

---

## Getting Started (Local Setup)

### 1. Prerequisites
- **Node.js** 18+ and **npm**
- A **Supabase** project ([supabase.com](https://supabase.com))
- A **Google Gemini API key** ([aistudio.google.com](https://aistudio.google.com))

### 2. Clone & Install Dependencies
```bash
git clone <your-repository-url>
cd ZenithOS
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the project root:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key

# Optional model overrides (defaults shown below)
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FAST_MODEL=gemini-3.5-flash-lite
```

### 4. Set Up the Supabase Database
Run the SQL migration scripts in your **Supabase SQL Editor** in order:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_companion_messages.sql`

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts
- `npm run dev` — Start the Next.js development server
- `npm run build` — Create an optimized production build
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint checks

---

## College Project Presentation (PPT) Guide

Use the slide-by-slide outline below to structure a **10–12 slide academic presentation**:

1. **Slide 1 — Title Slide**
   - **Title:** Zenith: An AI-Powered Life Intelligence System
   - **Subtitle:** Behavioral Analytics, Early Burnout Detection & Context-Aware AI Companion
   - Include team member names, guide/mentor name, department, and institution.
2. **Slide 2 — Introduction & Motivation**
   - Explain why mental fatigue, stress, and burnout go unnoticed in students and working professionals, and how treating well-being as a measurable system bridges the gap.
3. **Slide 3 — Problem Statement**
   - Highlight limitations of existing mood/habit apps: high manual input friction, lack of cross-metric correlation, no proactive burnout warning, and generic AI responses.
4. **Slide 4 — Proposed System (ZenithOS)**
   - Introduce Zenith as a full-stack web & PWA platform combining conversational check-ins, quantitative burnout modeling, AI journal analysis, and adaptive UI.
5. **Slide 5 — System Architecture**
   - Insert the [System Architecture](#system-architecture) Mermaid diagram showing Next.js 16, Supabase (PostgreSQL + RLS), Google Gemini API, and the Burnout Analytics Engine.
6. **Slide 6 — Core Modules & Features**
   - Summarize the 6 main modules: **Dashboard**, **Conversational Check-In**, **AI Journal**, **Behavioral Insights**, **AI Companion Chat**, and **Life Timeline**.
7. **Slide 7 — Burnout Detection Algorithm**
   - Present the weighted formula from `src/lib/analytics/burnout.ts` (`35%` Exhaustion, `25%` Detachment/Mood Flatness, `20%` Inefficacy/Focus Decline, `20%` Sustained Stress) and the `Low / Moderate / High` thresholds.
8. **Slide 8 — AI & Prompt Engineering**
   - Explain how Google Gemini (`@google/genai`) powers structured JSON extraction for natural-language check-ins, journal sentiment scoring, 30-day pattern mining, and context-grounded chat.
9. **Slide 9 — Database Design & Security**
   - Show the 6 PostgreSQL tables (`profiles`, `checkins`, `journal_entries`, `insights`, `timeline_events`, `companion_messages`) and emphasize **Row Level Security (RLS)** for user data isolation.
10. **Slide 10 — Tech Stack & Implementation Highlights**
    - Showcase Next.js 16, React 19, TypeScript, Tailwind CSS v4, Recharts, Zustand (Adaptive UI Modes), Supabase, and Gemini.
11. **Slide 11 — Live Demo / Screenshots**
    - Add screenshots of `/dashboard`, `/checkin`, `/journal`, `/insights`, and `/chat` (or demonstrate live).
12. **Slide 12 — Conclusion & Future Scope**
    - Summarize the impact and list future enhancements below.

---

## Future Enhancements

- **Wearable & Calendar Integrations:** Sync sleep, heart-rate variability (HRV), and meeting load automatically.
- **Voice Check-Ins:** Speech-to-text check-ins for hands-free daily reflection.
- **Proactive Push Notifications:** Smart alerts when burnout risk crosses the moderate/high threshold.
- **Exportable Wellness Reports:** Downloadable PDF/CSV behavioral summaries for personal review or therapy sessions.
