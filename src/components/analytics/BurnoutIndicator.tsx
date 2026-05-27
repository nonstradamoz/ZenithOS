'use client'

import { motion } from 'framer-motion'
import { BurnoutRisk } from '@/types'
import { AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react'

interface Props {
  risk: BurnoutRisk
  compact?: boolean
}

const levelConfig = {
  low:      { color: 'var(--calm)',    icon: CheckCircle,   label: 'Low risk',      bg: 'rgba(52,211,153,0.08)',  border: 'rgba(52,211,153,0.25)' },
  moderate: { color: 'var(--energized)', icon: AlertCircle, label: 'Moderate risk', bg: 'rgba(251,191,36,0.08)',  border: 'rgba(251,191,36,0.25)' },
  high:     { color: 'var(--anxious)', icon: AlertTriangle, label: 'High risk',     bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.25)' },
}

export default function BurnoutIndicator({ risk, compact = false }: Props) {
  const config = levelConfig[risk.level]
  const Icon = config.icon
  const pct = Math.round(risk.score * 100)

  if (compact) {
    return (
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={14} style={{ color: config.color }} />
          <span className="text-xs text-muted-foreground">Burnout risk</span>
        </div>
        <span className="text-xs font-semibold" style={{ color: config.color }}>{config.label}</span>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl p-5"
      style={{ background: config.bg, border: `1px solid ${config.border}` }}
    >
      <div className="flex items-center gap-3 mb-4">
        <Icon size={18} style={{ color: config.color }} />
        <div>
          <p className="text-sm font-semibold text-foreground">Burnout: {config.label}</p>
          <p className="text-xs text-muted-foreground">Based on 14-day patterns</p>
        </div>
        <span className="ml-auto font-display font-bold text-xl" style={{ color: config.color }}>
          {pct}%
        </span>
      </div>

      <div className="h-1.5 rounded-full overflow-hidden bg-muted mb-4">
        <motion.div
          className="h-full rounded-full"
          style={{ background: config.color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: [0.34, 1.56, 0.64, 1] }}
        />
      </div>

      {risk.factors.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {risk.factors.map(f => (
            <span
              key={f}
              className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-muted text-muted-foreground"
            >
              {f.replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  )
}
