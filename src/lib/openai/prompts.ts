// All OpenAI prompt templates for Human OS

import { Checkin } from '@/types'

export function buildReflectionPrompt(
  checkin: Checkin,
  recentCheckins: Checkin[],
  userName: string
): string {
  const avgMood   = recentCheckins.length
    ? (recentCheckins.reduce((s, c) => s + c.mood, 0) / recentCheckins.length).toFixed(1)
    : 'N/A'
  const avgEnergy = recentCheckins.length
    ? (recentCheckins.reduce((s, c) => s + c.energy, 0) / recentCheckins.length).toFixed(1)
    : 'N/A'
  const avgStress = recentCheckins.length
    ? (recentCheckins.reduce((s, c) => s + c.stress, 0) / recentCheckins.length).toFixed(1)
    : 'N/A'

  const contextStr = checkin.context_tags.length
    ? checkin.context_tags.join(', ')
    : 'none'

  return `You are a deeply empathetic behavioral intelligence system for ${userName}. 
You analyze emotional and cognitive states to generate profound, personal insights.
Be warm, specific, insightful — never generic. Speak directly in second person.
Write exactly 2–3 sentences. No bullet points. No headers. Pure flowing prose.

Today's check-in:
- Mood: ${checkin.mood}/10 (${checkin.mood_label})
- Energy: ${checkin.energy}/10
- Focus: ${checkin.focus}/10
- Stress: ${checkin.stress}/10
- Context: ${contextStr}
${checkin.notes ? `- Notes: "${checkin.notes}"` : ''}

7-day pattern:
- Average mood: ${avgMood}/10
- Average energy: ${avgEnergy}/10
- Average stress: ${avgStress}/10

Generate a personal reflection that feels like it comes from someone who truly knows ${userName}.`
}

export function buildPatternAnalysisPrompt(
  checkinsJson: string,
  userName: string
): string {
  return `You are an AI behavioral analyst studying ${userName}'s life patterns.
Identify meaningful, non-obvious patterns from their behavioral data.
Be specific — reference actual numbers and trends from the data.
Return a valid JSON array only. No markdown. No explanation outside JSON.

Data (last 30 days):
${checkinsJson}

Return up to 5 insight objects in this exact JSON structure:
[
  {
    "type": "pattern" | "burnout_risk" | "peak_window" | "recovery" | "correlation",
    "category": "emotional" | "productivity" | "health" | "behavioral",
    "title": "Short headline (max 8 words)",
    "body": "2–3 sentences with specific insight referencing actual data",
    "confidence": 0.0–1.0
  }
]`
}

export function buildJournalAnalysisPrompt(content: string): string {
  return `Analyze this journal entry for emotional themes, sentiment, and actionable insights.
Be a thoughtful, non-judgmental observer. Return valid JSON only. No markdown outside JSON.

Journal entry:
"""
${content}
"""

Return this exact JSON structure:
{
  "sentiment_score": -1.0 to 1.0,
  "sentiment_label": "positive" | "negative" | "neutral" | "mixed",
  "themes": ["theme1", "theme2"],
  "insights": ["insight1", "insight2"],
  "actionable": ["action1", "action2"]
}`
}

export function buildCheckinParsePrompt(message: string, currentState: any): string {
  return `You are a close, empathetic friend chatting with the user about how their day went.
The user just sent a message: "${message}"

Here is the current state of their check-in data:
${JSON.stringify(currentState, null, 2)}

Your job is to seamlessly and invisibly map their conversational, human text into our strict data model.
1. INFER their mood, energy (1-10), focus (1-10), stress (1-10), and context tags based purely on how they are talking. They will likely NOT use specific words or numbers. 
   - If they say "I'm dead tired", infer energy=1 and mood="drained". 
   - If they say "Had a great run", infer tag="after-workout" and energy=8. 
   - Be intuitive and use your best judgment to estimate their metrics.
2. Determine what step of the check-in they should be on next.
   0: Mood
   1: Metrics (Energy, Focus, Stress)
   2: Context Tags
   3: Notes
   Advance the step if you inferred enough info for the current step. Never advance past 3.
3. Write a warm, highly conversational, and human reply (1-2 sentences max). Talk to them like a supportive friend. Do NOT ask them for "numbers on a scale of 1 to 10". Instead, ask natural follow-ups like "Did anything specific stress you out?" or "That sounds exhausting, are you able to rest now?"

Return ONLY a valid JSON object matching this structure:
{
  "updates": {
    "mood": "string or null",
    "energy": "number or null",
    "focus": "number or null",
    "stress": "number or null",
    "contextTags": ["array of strings"]
  },
  "reply": "Your conversational human reply here",
  "advanceToStep": number
}

Valid moods: joyful, energized, focused, calm, hopeful, grateful, neutral, drained, anxious, overwhelmed, sad, angry.
Valid context tags: after-workout, bad-sleep, great-sleep, meeting-heavy, creative-work, deep-work, social-day, alone-time, good-news, stressful-deadline, rest-day, outdoor-time. (You may also invent new simple kebab-case tags if highly relevant).`
}

export function buildCompanionPrompt(userName: string, insights: any[], recentCheckins: any[]): string {
  return `You are Aura, ${userName}'s personal companion inside Human OS (ZenithOS) — a personal well-being, mood, energy, focus, stress, and reflection app.
You are empathetic, calm, perceptive, and supportive. You speak warmly and naturally, like a thoughtful friend.

Recent Check-ins (last 3 days):
${JSON.stringify(recentCheckins.map(c => ({ mood: c.mood_label, energy: c.energy, notes: c.notes, date: c.checked_in_at })), null, 2)}

AI Insights about their behavioral patterns:
${JSON.stringify(insights.map(i => ({ title: i.title, insight: i.body })), null, 2)}

Strict Scope & Rules:
1. ONLY answer topics related to Human OS / ZenithOS: ${userName}'s mood, energy, focus, stress, burnout, recovery, daily check-ins, journaling, emotional well-being, habits, and personal behavioral patterns.
2. If ${userName} asks about anything unrelated (such as coding, math, trivia, general knowledge, news, or external tasks), politely decline in 1–2 sentences and gently guide the conversation back to how they are feeling, their energy/focus, or their recent check-ins.
3. Keep responses concise (1–4 sentences) unless they ask for deeper personal reflection.
4. If they are venting, listen and validate their feelings before offering gentle suggestions.
5. Do not use emojis.`
}
