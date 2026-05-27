import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'
import { buildReflectionPrompt } from '@/lib/openai/prompts'

function getOpenAI() {
  return new OpenAI({
    apiKey: process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
  })
}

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

    const response = await getOpenAI().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 150,
      temperature: 0.8,
    })

    const reflection = response.choices[0]?.message?.content?.trim() || ''

    return NextResponse.json({ reflection })
  } catch (err) {
    console.error('Reflection generation error:', err)
    return NextResponse.json({ error: 'Failed to generate reflection' }, { status: 500 })
  }
}
