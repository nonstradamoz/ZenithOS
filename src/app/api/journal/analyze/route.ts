import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'
import { buildJournalAnalysisPrompt } from '@/lib/openai/prompts'

function getOpenAI() {
  return new OpenAI({
    apiKey: process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
  })
}

export async function POST(req: NextRequest) {
  try {
    const { entryId, content } = await req.json()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const prompt = buildJournalAnalysisPrompt(content)

    const response = await getOpenAI().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
      temperature: 0.6,
    })

    let text = response.choices[0]?.message?.content?.trim() || '{}'
    
    // Strip markdown formatting if Groq returns it
    if (text.startsWith('```')) {
      text = text.replace(/^```(json)?\n?/, '').replace(/```$/, '').trim()
    }

    const analysis = JSON.parse(text)

    await supabase
      .from('journal_entries')
      .update({
        sentiment_score: analysis.sentiment_score,
        sentiment_label: analysis.sentiment_label,
        themes: analysis.themes || [],
        ai_analysis: {
          insights: analysis.insights || [],
          patterns: analysis.patterns || [],
          actionable: analysis.actionable || [],
        },
      })
      .eq('id', entryId)
      .eq('user_id', user.id)

    return NextResponse.json({ analysis })
  } catch (err) {
    console.error('Journal analysis error:', err)
    return NextResponse.json({ error: 'Failed to analyze' }, { status: 500 })
  }
}
