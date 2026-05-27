'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/types'
import { User, Zap, BookOpen, LogOut, Save, ChevronDown, Check } from 'lucide-react'
import GlassCard from '@/components/ui/GlassCard'

interface Props {
  profile: Profile | null
  userId: string
  email: string
  stats: { checkins: number; journals: number }
}

const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Asia/Kolkata',
  'Asia/Tokyo', 'Asia/Singapore', 'Australia/Sydney', 'Pacific/Auckland',
]

export default function ProfileClient({ profile, userId, email, stats }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [name, setName] = useState(profile?.display_name || '')
  const [timezone, setTimezone] = useState(profile?.timezone || 'America/New_York')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    setSaving(true)
    await supabase.from('profiles').upsert({
      id: userId,
      display_name: name,
      timezone,
      updated_at: new Date().toISOString(),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    setSaving(false)
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="page-shell max-w-2xl">
      <header className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-foreground">Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">Your account and preferences</p>
      </header>

      <GlassCard className="p-6 md:p-8 mb-5" glow>
        <div className="flex items-center gap-5 mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-display font-bold text-primary-foreground flex-shrink-0 shadow-glow"
            style={{ background: 'var(--grad-iris)' }}
          >
            {name.trim() ? name.charAt(0).toUpperCase() : <User size={24} />}
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-foreground truncate">{name || 'Anonymous'}</h2>
            <p className="text-sm text-muted-foreground truncate mt-0.5">{email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Zap, label: 'Check-ins', value: stats.checkins },
            { icon: BookOpen, label: 'Journal entries', value: stats.journals },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-xl p-4 flex items-center gap-4 border border-border bg-muted/30"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-primary/10 text-primary">
                <Icon size={18} />
              </div>
              <div>
                <p className="font-display font-semibold text-2xl text-foreground leading-tight">{value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6 md:p-8 mb-5">
        <h3 className="font-display text-lg font-semibold text-foreground mb-6">Preferences</h3>

        <div className="flex flex-col gap-5">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Display name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Timezone</label>
            <div className="relative">
              <select
                value={timezone}
                onChange={e => setTimezone(e.target.value)}
                className="w-full px-4 py-2.5 pr-10 text-sm rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer"
              >
                {TIMEZONES.map(tz => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
              <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground" />
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="mt-8 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold btn-primary disabled:opacity-50"
        >
          {saved ? (
            <>
              <Check size={16} />
              <span>Saved</span>
            </>
          ) : (
            <>
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save changes'}</span>
            </>
          )}
        </button>
      </GlassCard>

      <GlassCard className="overflow-hidden">
        <button
          onClick={handleSignOut}
          className="w-full p-4 flex items-center justify-center gap-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut size={16} />
          <span>Sign out</span>
        </button>
      </GlassCard>
    </div>
  )
}
