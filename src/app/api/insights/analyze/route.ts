import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'
import { buildPatternAnalysisPrompt } from '@/lib/openai/prompts'

function getOpenAI() {
  return new OpenAI({
    apiKey: process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
  })
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || user.id !== userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Fetch last 30 days of checkins
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString()
    const { data: checkins } = await supabase
      .from('checkins')
      .select('mood,energy,focus,stress,mood_label,context_tags,checked_in_at')
      .eq('user_id', user.id)
      .gte('checked_in_at', thirtyDaysAgo)
      .order('checked_in_at', { ascending: true })

    if (!checkins?.length) return NextResponse.json({ insights: [] })

    const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user.id).single()
    const userName = profile?.display_name || 'you'

    const prompt = buildPatternAnalysisPrompt(JSON.stringify(checkins, null, 2), userName)

    const response = await getOpenAI().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 800,
      temperature: 0.7,
    })

    const content = response.choices[0]?.message?.content?.trim() || '[]'
    const cleanedContent = content.replace(/```json\n?|```/g, '').trim()
    let insights = []
    
    try {
      insights = JSON.parse(cleanedContent)
    } catch (e) {
      console.error('Failed to parse OpenAI response:', content)
      return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 })
    }

    // Store insights in DB
    if (insights && insights.length) {
      await supabase.from('insights').insert(
        insights.map((ins: Record<string, unknown>) => ({
          ...ins,
          user_id: user.id,
          data_window: {
            start_date: thirtyDaysAgo,
            end_date: new Date().toISOString(),
            data_points: checkins.length,
          },
        }))
      )
    }

    return NextResponse.json({ insights })
  } catch (err) {
    console.error('Insights analysis error:', err)
    return NextResponse.json({ error: 'Failed to analyze patterns' }, { status: 500 })
  }
}
