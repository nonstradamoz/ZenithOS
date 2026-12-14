'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { useUIStore } from '@/stores/ui.store'
import { DashboardStats, Profile } from '@/types'
import GlassCard from '@/components/ui/GlassCard'
import MetricRing from '@/components/ui/MetricRing'
import EmotionTrendChart from '@/components/analytics/EmotionTrendChart'
import AIReflectionCard from '@/components/dashboard/AIReflectionCard'
import BurnoutIndicator from '@/components/analytics/BurnoutIndicator'
import InsightsList from '@/components/dashboard/InsightsList'
import { getGreeting, moodLabelToEmoji, formatDate } from '@/lib/utils'
import { Zap, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface Props {
  profile: Profile | null
  stats: DashboardStats
  userName: string
}

const emptySubscribe = () => () => {}

export default function DashboardClient({ profile: _profile, stats, userName }: Props) {
  const syncModeFromCheckin = useUIStore(s => s.syncModeFromCheckin)
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false)

  useEffect(() => {
    syncModeFromCheckin(stats.todayCheckin)
  }, [stats.todayCheckin, syncModeFromCheckin])

  const { todayCheckin, weeklyAvgMood, weeklyAvgEnergy, weeklyAvgFocus, weeklyAvgStress, burnoutRisk, recentInsights, moodTrend } = stats

  return (
    <div className="page-shell">
      <header className="mb-10">
        <p className="section-label mb-2">{isClient ? formatDate(new Date(), 'long') : '\u00A0'}</p>
        <h1 className="font-display text-3xl md:text-[2.5rem] font-semibold text-foreground tracking-tight">
          {isClient ? getGreeting(userName) : `Welcome, ${userName}.`}
        </h1>
        {todayCheckin ? (
          <p className="text-muted-foreground mt-2 flex items-center gap-2 text-sm">
            <span className="text-lg">{moodLabelToEmoji(todayCheckin.mood_label)}</span>
            Feeling <span className="text-foreground capitalize font-medium">{todayCheckin.mood_label}</span> today
          </p>
        ) : (
          <p className="text-muted-foreground mt-2 text-sm">Your daily snapshot is waiting.</p>
        )}
      </header>

      {!todayCheckin && (
        <Link href="/checkin" className="block mb-8 group">
          <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-card p-6 flex items-center justify-between gap-4 transition-all hover:border-primary/40 hover:shadow-glow">
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
            <div className="relative">
              <p className="font-semibold text-foreground text-lg">Start your daily check-in</p>
              <p className="text-muted-foreground text-sm mt-1">Two minutes to capture how you feel right now</p>
            </div>
            <div className="relative w-12 h-12 rounded-xl flex items-center justify-center btn-primary shadow-glow group-hover:scale-105 transition-transform">
              <Zap size={20} />
            </div>
          </div>
        </Link>
      )}

      {todayCheckin && (
        <GlassCard className="p-6 md:p-8 mb-6" glow>
          <p className="section-label mb-6">Today&apos;s state</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 justify-items-center">
            <MetricRing value={todayCheckin.mood}   label="Mood" />
            <MetricRing value={todayCheckin.energy} label="Energy" />
            <MetricRing value={todayCheckin.focus}  label="Focus" />
            <MetricRing value={todayCheckin.stress} label="Stress" isStress />
          </div>
        </GlassCard>
      )}

      {todayCheckin?.ai_reflection && (
        <AIReflectionCard reflection={todayCheckin.ai_reflection} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <GlassCard className="p-6 lg:col-span-2">
          <p className="section-label mb-5">14-day emotional trend</p>
          <EmotionTrendChart data={moodTrend} />
        </GlassCard>

        <GlassCard className="p-6">
          <p className="section-label mb-5">Weekly overview</p>
          <div className="flex flex-col gap-4">
            {[
              { label: 'Avg mood',   value: weeklyAvgMood,   invert: false },
              { label: 'Avg energy', value: weeklyAvgEnergy, invert: false },
              { label: 'Avg focus',  value: weeklyAvgFocus,  invert: false },
              { label: 'Avg stress', value: weeklyAvgStress, invert: true },
            ].map(({ label, value, invert }) => (
              <div key={label}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <span className="text-xs font-semibold text-foreground">{value.toFixed(1)}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden bg-muted">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      background: invert ? 'var(--anxious)' : 'var(--grad-iris)',
                      width: `${(value / 10) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 pt-5 border-t border-border">
            <BurnoutIndicator risk={burnoutRisk} compact />
          </div>
        </GlassCard>
      </div>

      {recentInsights.length > 0 && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-5">
            <p className="section-label">AI insights</p>
            <Link
              href="/insights"
              className="text-xs font-medium text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <InsightsList insights={recentInsights.slice(0, 3)} />
        </GlassCard>
      )}
    </div>
  )
}
