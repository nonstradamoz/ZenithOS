import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getGeminiClient, GEMINI_FAST_MODEL } from '@/lib/gemini/client'
import { buildCompanionPrompt } from '@/lib/openai/prompts'

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json()
    if (!message) return NextResponse.json({ error: 'Message required' }, { status: 400 })

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString()

    // Run DB write and context/history reads in parallel to minimize latency
    const [
      { error: userInsertError },
      { data: profile },
      { data: insights },
      { data: checkins },
      { data: history, error: historyErr },
    ] = await Promise.all([
      supabase.from('companion_messages').insert({
        user_id: user.id,
        role: 'user',
        content: message,
      }),
      supabase.from('profiles').select('display_name').eq('id', user.id).single(),
      supabase
        .from('insights')
        .select('title, body')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('checkins')
        .select('mood_label, energy, notes, checked_in_at')
        .eq('user_id', user.id)
        .gte('checked_in_at', threeDaysAgo)
        .order('checked_in_at', { ascending: false }),
      supabase
        .from('companion_messages')
        .select('role, content')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10),
    ])

    if (userInsertError) {
      console.error('Failed to save user message:', userInsertError)
    }

    const userName = profile?.display_name || 'there'
    const systemPrompt = buildCompanionPrompt(userName, insights || [], checkins || [])

    let formattedHistory: { role: 'user' | 'assistant'; content: string }[] = []
    if (!historyErr && history) {
      // Reverse so oldest is first
      formattedHistory = history.reverse().map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }))
    }

    // If the DB successfully returned history, it MIGHT include the user message we just inserted.
    // Let's make sure the latest message in history isn't a duplicate of what we're about to add.
    if (formattedHistory.length > 0 && formattedHistory[formattedHistory.length - 1].content === message && formattedHistory[formattedHistory.length - 1].role === 'user') {
      // It's already in history, so we don't need to append it again manually.
    } else {
      // Append the current user message explicitly so the AI always sees it!
      formattedHistory.push({ role: 'user', content: message })
    }

    const geminiContents = formattedHistory.map((m) => ({
      role: m.role === 'assistant' ? ('model' as const) : ('user' as const),
      parts: [{ text: m.content }],
    }))

    // Gemini requires conversation history to start with a user turn
    while (geminiContents.length > 1 && geminiContents[0].role === 'model') {
      geminiContents.shift()
    }

    const stream = await getGeminiClient().models.generateContentStream({
      model: GEMINI_FAST_MODEL,
      contents: geminiContents,
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: 250,
        temperature: 0.7,
      },
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        let fullReply = ''
        try {
          for await (const chunk of stream) {
            const text = chunk.text
            if (text) {
              fullReply += text
              controller.enqueue(encoder.encode(text))
            }
          }
          const finalReply = fullReply.trim() || "I'm here for you. How are you feeling right now?"
          if (!fullReply) {
            controller.enqueue(encoder.encode(finalReply))
          }
          const { error: insertError } = await supabase.from('companion_messages').insert({
            user_id: user.id,
            role: 'assistant',
            content: finalReply,
          })
          if (insertError) {
            console.error('Failed to save bot message to DB:', insertError)
          }
        } catch (streamErr) {
          console.error('Chat stream error:', streamErr)
          controller.error(streamErr)
          return
        }
        controller.close()
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
      },
    })
  } catch (err) {
    console.error('Chat error:', err)
    return NextResponse.json({ error: 'Failed to process chat' }, { status: 500 })
  }
}
