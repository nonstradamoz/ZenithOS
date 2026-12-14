import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getGeminiClient, GEMINI_FREE_MODEL } from '@/lib/gemini/client'
import { buildCompanionPrompt } from '@/lib/openai/prompts'

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json()
    if (!message) return NextResponse.json({ error: 'Message required' }, { status: 400 })

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Save user message
    const { error: userInsertError } = await supabase.from('companion_messages').insert({
      user_id: user.id,
      role: 'user',
      content: message
    })

    if (userInsertError) {
      console.error('Failed to save user message:', userInsertError)
    }

    // Fetch context
    const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user.id).single()
    const userName = profile?.display_name || 'there'

    const { data: insights } = await supabase.from('insights').select('title, body').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5)
    
    const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString()
    const { data: checkins } = await supabase.from('checkins').select('mood_label, energy, notes, checked_in_at').eq('user_id', user.id).gte('checked_in_at', threeDaysAgo).order('checked_in_at', { ascending: false })

    const systemPrompt = buildCompanionPrompt(userName, insights || [], checkins || [])

    // Fetch last 10 messages for conversation history (excluding the one we just tried to insert)
    let formattedHistory: any[] = []
    const { data: history, error: historyErr } = await supabase.from('companion_messages')
      .select('role, content')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)
    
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

    const response = await getGeminiClient().models.generateContent({
      model: GEMINI_FREE_MODEL,
      contents: geminiContents,
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: 500,
        temperature: 0.7,
      },
    })

    const botReply = response.text?.trim() || "I'm not sure what to say, but I'm here for you."

    // Save bot message
    const { data: savedMsg, error: insertError } = await supabase.from('companion_messages').insert({
      user_id: user.id,
      role: 'assistant',
      content: botReply
    }).select().single()

    if (insertError) {
      console.error('Failed to save bot message to DB:', insertError)
    }

    const returnedMessage = savedMsg || {
      id: Date.now().toString(),
      role: 'assistant',
      content: botReply,
      created_at: new Date().toISOString()
    }

    return NextResponse.json({ message: returnedMessage })
  } catch (err) {
    console.error('Chat error:', err)
    return NextResponse.json({ error: 'Failed to process chat' }, { status: 500 })
  }
}
