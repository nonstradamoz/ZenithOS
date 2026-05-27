import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  delay?: number
  glow?: boolean
}

export default function GlassCard({ children, className = '', onClick, glow }: CardProps) {
  return (
    <div
      className={cn(
        'glass-card text-card-foreground',
        glow && 'shadow-glow',
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
