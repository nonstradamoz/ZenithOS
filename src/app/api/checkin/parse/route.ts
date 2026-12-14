import { NextRequest, NextResponse } from 'next/server'
import { getGeminiClient, GEMINI_FREE_MODEL } from '@/lib/gemini/client'
import { buildCheckinParsePrompt } from '@/lib/openai/prompts'

export async function POST(req: NextRequest) {
  try {
    const { message, currentState } = await req.json()
    if (!message) {
      return NextResponse.json({ error: 'Message required' }, { status: 400 })
    }

    const prompt = buildCheckinParsePrompt(message, currentState || {})
    
    const response = await getGeminiClient().models.generateContent({
      model: GEMINI_FREE_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        maxOutputTokens: 300,
        temperature: 0.5,
      },
    })

    const content = response.text?.trim() || '{}'
    const cleanedContent = content.replace(/```json\n?|```/g, '').trim()
    
    let parsed
    try {
      parsed = JSON.parse(cleanedContent)
    } catch (e) {
      console.error('Failed to parse checkin response:', cleanedContent)
      return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 })
    }

    return NextResponse.json(parsed)
  } catch (err: any) {
    console.error('Checkin parse error:', err)
    return NextResponse.json({ error: err.message || 'Failed to parse message' }, { status: 500 })
  }
}

