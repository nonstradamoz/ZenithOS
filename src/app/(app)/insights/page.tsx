import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import InsightsClient from './InsightsClient'

export default async function InsightsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: insights } = await supabase
    .from('insights')
    .select('*')
    .eq('user_id', user.id)
    .order('generated_at', { ascending: false })

  const { data: checkins } = await supabase
    .from('checkins')
    .select('mood,energy,focus,stress,checked_in_at')
    .eq('user_id', user.id)
    .order('checked_in_at', { ascending: false })
    .limit(30)

  return (
    <InsightsClient
      insights={insights || []}
      checkins={checkins || []}
      userId={user.id}
    />
  )
}
