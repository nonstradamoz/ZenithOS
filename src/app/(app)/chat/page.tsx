'use client'

import { useState, useEffect, useRef } from 'react'
import { ArrowUp, Loader2, MessageCircle } from 'lucide-react'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

const STARTER_PROMPTS = [
  'How have my mood and energy been trending?',
  'I feel drained today and want to unpack why',
  'Help me reflect on my focus and stress levels',
]

function ChatMessage({ role, content }: { role: 'user' | 'assistant'; content: string }) {
  const isUser = role === 'user'
  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-sm font-medium'
            : 'bg-secondary/70 border border-border text-foreground rounded-bl-sm'
        }`}
      >
        {content}
      </div>
    </div>
  )
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/chat/history')
      .then((res) => res.json())
      .then((data) => {
        if (data.messages) setMessages(data.messages)
      })
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isStreaming])

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isStreaming) return

    const now = new Date().toISOString()
    const userMsg: Message = {
      id: `user-${crypto.randomUUID()}`,
      role: 'user',
      content: trimmed,
      created_at: now,
    }
    const botId = `bot-${crypto.randomUUID()}`

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsStreaming(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      })

      if (!res.ok || !res.body) {
        setMessages((prev) => [
          ...prev,
          {
            id: botId,
            role: 'assistant',
            content: 'Unable to connect right now. Please try again.',
            created_at: new Date().toISOString(),
          },
        ])
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let inserted = false

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        if (!chunk) continue

        if (!inserted) {
          inserted = true
          setMessages((prev) => [
            ...prev,
            {
              id: botId,
              role: 'assistant',
              content: chunk,
              created_at: new Date().toISOString(),
            },
          ])
        } else {
          setMessages((prev) =>
            prev.map((m) => (m.id === botId ? { ...m, content: m.content + chunk } : m))
          )
        }
      }

      if (!inserted) {
        setMessages((prev) => [
          ...prev,
          {
            id: botId,
            role: 'assistant',
            content: 'I am here to listen. How are you feeling today?',
            created_at: new Date().toISOString(),
          },
        ])
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: botId,
          role: 'assistant',
          content: 'Network error. Please try again.',
          created_at: new Date().toISOString(),
        },
      ])
    } finally {
      setIsStreaming(false)
      inputRef.current?.focus()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] md:min-h-screen flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-2xl h-[86vh] max-h-[860px] rounded-2xl border border-border bg-card/80 backdrop-blur-md flex flex-col overflow-hidden">
        {/* Minimal Header */}
        <header className="px-5 py-4 border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center">
              <MessageCircle size={16} className="text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-foreground tracking-tight">Aura</h1>
              <p className="text-xs text-muted-foreground">Personal reflection &amp; well-being</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Online
          </span>
        </header>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 md:px-6 py-5 flex flex-col gap-3 custom-scrollbar"
        >
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <Loader2 size={20} className="animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="my-auto flex flex-col items-center text-center px-4 py-8">
              <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                <MessageCircle size={20} className="text-primary" />
              </div>
              <h2 className="font-display text-lg font-semibold text-foreground mb-1.5">
                Check in with Aura
              </h2>
              <p className="text-xs text-muted-foreground max-w-xs mb-6 leading-relaxed">
                Ask about your mood, energy, focus, stress, or recent check-in patterns.
              </p>
              <div className="flex flex-col gap-2 w-full max-w-sm">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="text-left text-xs text-foreground/85 bg-secondary/50 hover:bg-secondary border border-border rounded-xl px-3.5 py-2.5 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <ChatMessage key={msg.id} role={msg.role} content={msg.content} />
              ))}
              {isStreaming && messages[messages.length - 1]?.role === 'user' && (
                <div className="flex justify-start">
                  <div className="bg-secondary/70 border border-border rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-pulse" />
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:300ms]" />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="p-3 md:p-4 border-t border-border bg-background/40 flex items-center gap-2.5 shrink-0"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming || isLoading}
            placeholder="Write about how you feel or ask about your patterns..."
            className="flex-1 bg-secondary/60 border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming || isLoading}
            aria-label="Send message"
            className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 disabled:opacity-40 hover:opacity-90 transition-opacity"
          >
            {isStreaming ? <Loader2 size={16} className="animate-spin" /> : <ArrowUp size={16} />}
          </button>
        </form>
      </div>
    </div>
  )
}
