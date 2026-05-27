'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Insight } from '@/types'
import GlassCard from '@/components/ui/GlassCard'
import InsightsList from '@/components/dashboard/InsightsList'
import EmotionTrendChart from '@/components/analytics/EmotionTrendChart'
import BurnoutIndicator from '@/components/analytics/BurnoutIndicator'
import { calculateBurnoutRisk, getMoodTrend } from '@/lib/analytics/burnout'
import { Sparkles, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Checkin {
  mood: number; energy: number; focus: number; stress: number; checked_in_at: string
  id?: string; user_id?: string; mood_label?: string; context_tags?: string[]
  notes?: string; ai_reflection?: string | null; created_at?: string
}

interface Props {
  insights: Insight[]
  checkins: Checkin[]
  userId: string
}

const CATEGORIES = ['all', 'emotional', 'productivity', 'health', 'behavioral'] as const

export default function InsightsClient({ insights: initialInsights, checkins, userId }: Props) {
  const [insights, setInsights] = useState<Insight[]>(initialInsights)
  const [category, setCategory] = useState<string>('all')
  const [generating, setGenerating] = useState(false)

  async function generateInsights() {
    setGenerating(true)
    try {
      const res = await fetch('/api/insights/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })
      
      const data = await res.json()
      
      if (res.ok) {
        const newInsights = data.insights || []
        if (newInsights.length > 0) {
          setInsights(prev => [...newInsights, ...prev])
        } else {
          alert("Couldn't find any strong patterns yet. Try logging a few more check-ins!")
        }
      } else {
        alert("Failed to analyze patterns: " + (data.error || 'Unknown error'))
      }
    } catch (err) {
      console.error(err)
      alert("Network error while trying to run analysis.")
    }
    setGenerating(false)
  }

  const filtered = category === 'all' ? insights : insights.filter(i => i.category === category)
  const burnoutRisk = calculateBurnoutRisk(checkins as Parameters<typeof calculateBurnoutRisk>[0])
  const moodTrend = getMoodTrend(checkins as Parameters<typeof getMoodTrend>[0])

  return (
    <div className="page-shell max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10"
      >
        <div>
          <h1 className="font-display text-3xl font-semibold text-foreground">AI Insights</h1>
          <p className="text-muted-foreground text-sm mt-1">Patterns discovered from your check-ins and journal</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={generateInsights}
          disabled={generating}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold btn-primary disabled:opacity-50 shrink-0"
        >
          {generating
            ? <RefreshCw size={14} className="animate-spin" />
            : <Sparkles size={14} />
          }
          {generating ? 'Analyzing...' : 'Run analysis'}
        </motion.button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <GlassCard className="p-6">
          <p className="section-label mb-4">Burnout assessment</p>
          <BurnoutIndicator risk={burnoutRisk} />
        </GlassCard>
        <GlassCard className="p-6">
          <p className="section-label mb-4">30-day trend</p>
          <EmotionTrendChart data={moodTrend} />
        </GlassCard>
      </div>

      <div className="flex gap-2 flex-wrap mb-5">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-all border',
              category === cat
                ? 'bg-primary/15 border-primary/40 text-primary'
                : 'bg-muted/40 border-border text-muted-foreground hover:text-foreground'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <GlassCard className="p-6">
        {filtered.length === 0 ? (
          <div className="text-center py-14">
            <Sparkles size={32} className="mx-auto mb-3 text-muted-foreground/40" />
            <p className="text-muted-foreground text-sm">No insights yet. Run your first analysis.</p>
          </div>
        ) : (
          <InsightsList insights={filtered} />
        )}
      </GlassCard>
    </div>
  )
}
