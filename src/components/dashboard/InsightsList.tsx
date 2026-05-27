'use client'

import { motion } from 'framer-motion'
import { Insight } from '@/types'
import { TrendingUp, AlertTriangle, Zap, Heart, Brain } from 'lucide-react'

interface Props {
  insights: Insight[]
}

const typeConfig = {
  pattern:      { icon: TrendingUp,    color: 'var(--focused)' },
  burnout_risk: { icon: AlertTriangle, color: 'var(--anxious)' },
  peak_window:  { icon: Zap,           color: 'var(--energized)' },
  recovery:     { icon: Heart,         color: 'var(--calm)' },
  correlation:  { icon: Brain,         color: 'var(--joy)' },
}

export default function InsightsList({ insights }: Props) {
  return (
    <div className="flex flex-col gap-2">
      {insights.map((insight, i) => {
        const { icon: Icon, color } = typeConfig[insight.type] ?? typeConfig.pattern
        return (
          <motion.div
            key={insight.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-muted/40 transition-colors"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${color}18` }}
            >
              <Icon size={15} style={{ color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground mb-0.5">{insight.title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{insight.body}</p>
            </div>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-semibold flex-shrink-0"
              style={{ background: `${color}15`, color }}
            >
              {Math.round(insight.confidence * 100)}%
            </span>
          </motion.div>
        )
      })}
    </div>
  )
}
