'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUIStore } from '@/stores/ui.store'
import {
  LayoutDashboard,
  BookOpen,
  Lightbulb,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
  Zap,
  MessageCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/checkin',   label: 'Check-In',   icon: Zap },
  { href: '/journal',   label: 'Journal',    icon: BookOpen },
  { href: '/insights',  label: 'Insights',   icon: Lightbulb },
  { href: '/chat',      label: 'Companion',  icon: MessageCircle },
  { href: '/timeline',  label: 'Timeline',   icon: Clock },
  { href: '/profile',   label: 'Profile',    icon: User },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, setSidebarCollapsed } = useUIStore()

  return (
    <aside
      className={cn(
        'relative z-20 flex flex-col h-full flex-shrink-0 border-r border-border bg-card/40 backdrop-blur-xl transition-all duration-300',
        sidebarCollapsed ? 'w-[72px]' : 'w-[248px]'
      )}
    >
      <div
        className={cn(
          'flex items-center gap-3 px-4 py-6 overflow-hidden',
          sidebarCollapsed && 'justify-center px-0'
        )}
      >
        <div className="w-8 h-8 rounded-xl bg-black flex items-center justify-center shadow-glow shrink-0 overflow-hidden border border-border">
          <Image src="/logo.png" alt="Zenith Logo" width={32} height={32} className="object-cover" />
        </div>
        {!sidebarCollapsed && (
          <div className="whitespace-nowrap">
            <p className="font-display font-semibold text-[15px] text-foreground leading-tight">Zenith</p>
            <p className="text-[10px] text-muted-foreground tracking-wider">Life intelligence</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-2 flex flex-col gap-0.5 overflow-y-auto overflow-x-hidden">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link key={href} href={href}>
              <div
                className={cn(
                  'relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer group',
                  active
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  sidebarCollapsed && 'justify-center px-0'
                )}
                title={sidebarCollapsed ? label : undefined}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-primary" />
                )}
                <Icon
                  size={18}
                  className={cn('flex-shrink-0', active && 'text-primary')}
                />
                {!sidebarCollapsed && (
                  <span className="text-sm font-medium truncate">{label}</span>
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl transition-colors hover:bg-muted/60 text-muted-foreground hover:text-foreground text-xs font-medium',
            sidebarCollapsed && 'px-0'
          )}
          aria-label="Toggle sidebar"
        >
          {sidebarCollapsed ? (
            <ChevronRight size={16} />
          ) : (
            <>
              <ChevronLeft size={16} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}
