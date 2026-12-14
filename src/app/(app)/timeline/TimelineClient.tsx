'use client'

import { useMemo, useSyncExternalStore } from 'react'
import { formatDate, moodLabelToEmoji } from '@/lib/utils'
import { BookOpen, Zap, Star } from 'lucide-react'

interface Checkin {
  id: string; mood: number; energy: number; focus: number; stress: number
  mood_label: string; checked_in_at: string; ai_reflection: string | null
}
interface JournalEntry {
  id: string; title: string; content: string
  sentiment_label: string | null; themes: string[]; written_at: string
}
interface TimelineEvent {
  id: string; type: string; category: string; title: string
  description: string | null; emotion: string | null; intensity: number | null; occurred_at: string
}

interface UnifiedEvent {
  id: string
  date: string
  type: 'checkin' | 'journal' | 'event'
  title: string
  subtitle: string
  icon: string
  detail?: string
  score?: number
}

interface Props {
  checkins: Checkin[]
  journalEntries: JournalEntry[]
  timelineEvents: TimelineEvent[]
}

function groupByMonth(events: UnifiedEvent[]) {
  const groups: Record<string, UnifiedEvent[]> = {}
  events.forEach(ev => {
    const key = new Date(ev.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    if (!groups[key]) groups[key] = []
    groups[key].push(ev)
  })
  return groups
}

const emptySubscribe = () => () => {}

export default function TimelineClient({ checkins, journalEntries, timelineEvents }: Props) {
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false)
  const unified: UnifiedEvent[] = useMemo(() => {
    const items: UnifiedEvent[] = [
      ...checkins.map(c => ({
        id: c.id,
        date: c.checked_in_at,
        type: 'checkin' as const,
        title: `${moodLabelToEmoji(c.mood_label)} ${c.mood_label}`,
        subtitle: `Energy ${c.energy} · Focus ${c.focus} · Stress ${c.stress}`,
        icon: '⚡',
        detail: c.ai_reflection || undefined,
        score: c.mood,
      })),
      ...journalEntries.map(j => ({
        id: j.id,
        date: j.written_at,
        type: 'journal' as const,
        title: j.title,
        subtitle: j.themes?.slice(0, 3).map(t => `#${t}`).join(' · ') || 'Journal entry',
        icon: '📓',
        detail: j.content.slice(0, 120) + (j.content.length > 120 ? '...' : ''),
      })),
      ...timelineEvents.map(e => ({
        id: e.id,
        date: e.occurred_at,
        type: 'event' as const,
        title: e.title,
        subtitle: `${e.category} · ${e.type}`,
        icon: '⭐',
        detail: e.description || undefined,
        score: e.intensity || undefined,
      })),
    ]
    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [checkins, journalEntries, timelineEvents])

  const groups = groupByMonth(unified)

  return (
    <div className="page-shell max-w-3xl">
      <header className="mb-10">
        <h1 className="font-display text-3xl font-semibold text-foreground">Timeline</h1>
        <p className="text-muted-foreground text-sm mt-1">Your check-ins, journal entries, and life events in one stream</p>
      </header>

      {Object.keys(groups).length === 0 ? (
        <div className="text-center py-20 glass-card p-10">
          <Star size={40} className="mx-auto mb-4 text-primary/50" />
          <p className="text-sm font-medium text-foreground">No events yet</p>
          <p className="text-xs text-muted-foreground mt-1">Complete a check-in or journal entry to start your timeline.</p>
        </div>
      ) : (
        Object.entries(groups).map(([month, events]) => (
          <div key={month} className="mb-10 relative">
            <h2 className="section-label mb-6 pl-12 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary shadow-glow" />
              {month}
            </h2>

            <div className="relative">
              <div className="absolute left-[19px] top-0 bottom-0 w-px bg-gradient-to-b from-primary/40 via-border to-transparent" />

              <div className="flex flex-col gap-5">
                {events.map((ev) => {
                  const Icon = ev.type === 'journal' ? BookOpen : ev.type === 'event' ? Star : Zap
                  const badge =
                    ev.type === 'journal' ? 'Journal' :
                    ev.type === 'checkin' ? 'Check-in' : 'Event'

                  return (
                    <div key={ev.id} className="flex gap-4 relative">
                      <div className="relative flex-shrink-0 z-10">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-card border border-primary/30 text-primary shadow-glow">
                          <Icon size={16} />
                        </div>
                      </div>

                      <div className="flex-1 glass-card p-5 hover:border-primary/25 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-grow min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <p className="text-sm font-semibold text-foreground capitalize">{ev.title}</p>
                              <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                                {badge}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mb-3">{ev.subtitle}</p>
                            {ev.detail && (
                              <p className="text-sm text-foreground/80 leading-relaxed line-clamp-2 bg-muted/40 p-3 rounded-lg border border-border">
                                {ev.detail}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1 flex-shrink-0">
                            <span className="text-[11px] text-muted-foreground">{isClient ? formatDate(ev.date, 'relative') : '\u00A0'}</span>
                            {ev.score !== undefined && (
                              <span className="text-xs font-semibold text-primary bg-primary/10 border border-primary/20 rounded-lg px-2 py-0.5">
                                {ev.score}/10
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
