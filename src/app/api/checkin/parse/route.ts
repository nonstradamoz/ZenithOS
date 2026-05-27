import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { buildCheckinParsePrompt } from '@/lib/openai/prompts'

function getOpenAI() {
  return new OpenAI({
    apiKey: process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
  })
}

export async function POST(req: NextRequest) {
  try {
    const { message, currentState } = await req.json()
    if (!message) {
      return NextResponse.json({ error: 'Message required' }, { status: 400 })
    }

    const prompt = buildCheckinParsePrompt(message, currentState || {})
    
    const response = await getOpenAI().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'system', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 300,
      temperature: 0.5,
    })

    const content = response.choices[0]?.message?.content?.trim() || '{}'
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

