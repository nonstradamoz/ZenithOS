import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, format: 'short' | 'long' | 'relative' = 'short'): string {
  const d = typeof date === 'string' ? new Date(date) : date

  if (format === 'relative') {
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    const mins  = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days  = Math.floor(diff / 86400000)

    if (mins < 1)   return 'just now'
    if (mins < 60)  return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days === 1) return 'yesterday'
    if (days < 7)   return `${days}d ago`
  }

  if (format === 'long') {
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  }

  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function getGreeting(name: string): string {
  const hour = new Date().getHours()
  if (hour < 5)  return `Still burning the midnight oil, ${name}.`
  if (hour < 12) return `Good morning, ${name}.`
  if (hour < 17) return `Good afternoon, ${name}.`
  if (hour < 21) return `Good evening, ${name}.`
  return `Late night, ${name}.`
}

export function scoreToColor(score: number): string {
  if (score >= 8) return 'var(--calm)'
  if (score >= 6) return 'var(--energized)'
  if (score >= 4) return 'var(--joy)'
  if (score >= 2) return 'var(--anxious)'
  return 'var(--drained)'
}

export function stressToColor(score: number): string {
  if (score >= 8) return 'var(--anxious)'
  if (score >= 6) return 'var(--joy)'
  if (score >= 4) return 'var(--calm)'
  return 'var(--calm)'
}

export function moodLabelToEmoji(label: string): string {
  const map: Record<string, string> = {
    joyful:      '✨',
    calm:        '🌊',
    anxious:     '⚡',
    focused:     '🎯',
    drained:     '🌫',
    energized:   '🔥',
    sad:         '🌧',
    angry:       '🌪',
    neutral:     '○',
    overwhelmed: '🌊',
    hopeful:     '🌅',
    grateful:    '💫',
  }
  return map[label] ?? '○'
}
