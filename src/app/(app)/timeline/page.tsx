import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TimelineClient from './TimelineClient'

export default async function TimelinePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Merge checkins + journal entries + timeline events into a unified timeline
  const [{ data: checkins }, { data: entries }, { data: events }] = await Promise.all([
    supabase.from('checkins')
      .select('id,mood,energy,focus,stress,mood_label,checked_in_at,ai_reflection')
      .eq('user_id', user.id)
      .order('checked_in_at', { ascending: false })
      .limit(60),
    supabase.from('journal_entries')
      .select('id,title,content,sentiment_label,themes,written_at')
      .eq('user_id', user.id)
      .order('written_at', { ascending: false })
      .limit(30),
    supabase.from('timeline_events')
      .select('*')
      .eq('user_id', user.id)
      .order('occurred_at', { ascending: false })
      .limit(20),
  ])

  return (
    <TimelineClient
      checkins={checkins || []}
      journalEntries={entries || []}
      timelineEvents={events || []}
    />
  )
}
