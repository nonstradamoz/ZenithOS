'use client'

import { motion } from 'framer-motion'
import { scoreToColor, stressToColor } from '@/lib/utils'

interface MetricRingProps {
  value: number
  label: string
  size?: number
  strokeWidth?: number
  isStress?: boolean
  delay?: number
}

export default function MetricRing({
  value,
  label,
  size = 92,
  strokeWidth = 6,
  isStress = false,
  delay = 0,
}: MetricRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const pct = Math.max(0, Math.min(10, value)) / 10
  const offset = circumference * (1 - pct)
  const color = isStress ? stressToColor(value) : scoreToColor(value)

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.12)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, delay, ease: [0.34, 1.56, 0.64, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="font-display font-semibold text-2xl leading-none text-foreground"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: delay + 0.6 }}
          >
            {value}
          </motion.span>
          <span className="text-[10px] text-muted-foreground mt-0.5">/10</span>
        </div>
      </div>
      <span className="text-[11px] font-medium tracking-wider uppercase text-muted-foreground">{label}</span>
    </div>
  )
}
