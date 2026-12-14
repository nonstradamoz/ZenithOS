import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getGeminiClient, GEMINI_FREE_MODEL } from '@/lib/gemini/client'
import { buildReflectionPrompt } from '@/lib/openai/prompts'

export async function POST(req: NextRequest) {
  try {
    const { checkinId } = await req.json()
    if (!checkinId) return NextResponse.json({ error: 'checkinId required' }, { status: 400 })

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Fetch the check-in
    const { data: checkin, error: checkinErr } = await supabase
      .from('checkins')
      .select('*')
      .eq('id', checkinId)
      .eq('user_id', user.id)
      .single()

    if (checkinErr || !checkin) return NextResponse.json({ error: 'Checkin not found' }, { status: 404 })

    // Fetch recent check-ins for context
    const { data: recentCheckins } = await supabase
      .from('checkins')
      .select('*')
      .eq('user_id', user.id)
      .neq('id', checkinId)
      .order('checked_in_at', { ascending: false })
      .limit(7)

    // Fetch profile for name
    const { data: profile } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .single()

    const userName = profile?.display_name || 'there'
    const prompt = buildReflectionPrompt(checkin, recentCheckins || [], userName)

    const response = await getGeminiClient().models.generateContent({
      model: GEMINI_FREE_MODEL,
      contents: prompt,
      config: {
        maxOutputTokens: 150,
        temperature: 0.8,
      },
    })

    const reflection = response.text?.trim() || ''

    return NextResponse.json({ reflection })
  } catch (err) {
    console.error('Reflection generation error:', err)
    return NextResponse.json({ error: 'Failed to generate reflection' }, { status: 500 })
  }
}
