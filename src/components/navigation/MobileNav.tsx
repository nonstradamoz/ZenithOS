'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Zap, BookOpen, Lightbulb, Clock, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Home',     icon: LayoutDashboard },
  { href: '/checkin',   label: 'Check-In', icon: Zap },
  { href: '/journal',   label: 'Journal',  icon: BookOpen },
  { href: '/insights',  label: 'Insights', icon: Lightbulb },
  { href: '/chat',      label: 'Companion', icon: MessageCircle },
  { href: '/timeline',  label: 'Timeline', icon: Clock },
]

export default function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 flex md:hidden px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
      <div className="flex w-full rounded-2xl border border-border bg-card/90 backdrop-blur-xl shadow-card">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link key={href} href={href} className="flex-1">
              <div className="flex flex-col items-center gap-1 py-2.5">
                <div
                  className={cn(
                    'p-1.5 rounded-xl transition-all duration-200',
                    active && 'bg-primary/15'
                  )}
                >
                  <Icon
                    size={20}
                    className={cn(
                      'transition-colors',
                      active ? 'text-primary' : 'text-muted-foreground'
                    )}
                  />
                </div>
                <span
                  className={cn(
                    'text-[10px] font-medium tracking-wide transition-colors',
                    active ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  {label}
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
