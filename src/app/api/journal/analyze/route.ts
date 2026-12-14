import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getGeminiClient, GEMINI_FREE_MODEL } from '@/lib/gemini/client'
import { buildJournalAnalysisPrompt } from '@/lib/openai/prompts'

export async function POST(req: NextRequest) {
  try {
    const { entryId, content } = await req.json()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const prompt = buildJournalAnalysisPrompt(content)

    const response = await getGeminiClient().models.generateContent({
      model: GEMINI_FREE_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        maxOutputTokens: 500,
        temperature: 0.6,
      },
    })

    let text = response.text?.trim() || '{}'
    
    // Strip markdown formatting if returned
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
