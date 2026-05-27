'use client'

import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

interface Props {
  reflection: string
  delay?: number
}

export default function AIReflectionCard({ reflection, delay = 0 }: Props) {
  const words = reflection.split(' ')

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative mb-6 rounded-2xl p-6 md:p-7 overflow-hidden border border-primary/20 bg-gradient-to-br from-primary/8 via-card to-card"
    >
      <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full blur-[70px] pointer-events-none bg-primary/20" />

      <div className="relative flex items-start gap-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-glow"
          style={{ background: 'var(--grad-iris)' }}
        >
          <Sparkles size={16} className="text-primary-foreground" />
        </div>
        <div>
          <p className="section-label mb-3">AI reflection</p>
          <p className="text-foreground/90 leading-relaxed text-sm md:text-[15px]">
            {words.map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: delay + 0.4 + i * 0.03 }}
                className="inline-block mr-1"
              >
                {word}
              </motion.span>
            ))}
          </p>
        </div>
      </div>
    </motion.div>
  )
}
