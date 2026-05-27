import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './DashboardClient'
import { calculateBurnoutRisk, getMoodTrend } from '@/lib/analytics/burnout'
import PageLoader from '@/components/ui/PageLoader'

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading your dashboard..." />}>
      <DashboardContent />
    </Suspense>
  )
}

async function DashboardContent() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString()
  const { data: checkins } = await supabase
    .from('checkins')
    .select('*')
    .eq('user_id', user.id)
    .gte('checked_in_at', thirtyDaysAgo)
    .order('checked_in_at', { ascending: false })

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const { data: todayCheckins } = await supabase
    .from('checkins')
    .select('*')
    .eq('user_id', user.id)
    .gte('checked_in_at', todayStart.toISOString())
    .order('checked_in_at', { ascending: false })
    .limit(1)

  const { data: insights } = await supabase
    .from('insights')
    .select('*')
    .eq('user_id', user.id)
    .order('generated_at', { ascending: false })
    .limit(5)

  const allCheckins = checkins || []
  const todayCheckin = todayCheckins?.[0] || null

  const weekCheckins = allCheckins.slice(0, 7)
  const avg = (field: 'mood' | 'energy' | 'focus' | 'stress') =>
    weekCheckins.length ? weekCheckins.reduce((s, c) => s + c[field], 0) / weekCheckins.length : 0

  const dashboardStats = {
    todayCheckin,
    weeklyAvgMood:    avg('mood'),
    weeklyAvgEnergy:  avg('energy'),
    weeklyAvgFocus:   avg('focus'),
    weeklyAvgStress:  avg('stress'),
    burnoutRisk:      calculateBurnoutRisk(allCheckins),
    recentInsights:   insights || [],
    moodTrend:        getMoodTrend(allCheckins),
  }

  return (
    <DashboardClient
      profile={profile}
      stats={dashboardStats}
      userName={profile?.display_name || user.email?.split('@')[0] || 'there'}
    />
  )
}
