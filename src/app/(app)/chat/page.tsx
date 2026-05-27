'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Send, User } from 'lucide-react'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

function ChatBubble({ role, children }: { role: 'user' | 'assistant', children: React.ReactNode }) {
  const isBot = role === 'assistant'
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex w-full ${isBot ? 'justify-start' : 'justify-end'} mb-4`}
    >
      {isBot ? (
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mr-3 mt-1 shrink-0 border border-primary/30">
          <Sparkles size={14} className="text-primary" />
        </div>
      ) : (
        <div className="w-11 shrink-0" />
      )}
      <div className={`max-w-[85%] rounded-2xl p-4 text-sm ${
        isBot 
          ? 'glass-card rounded-tl-sm text-foreground shadow-sm' 
          : 'bg-primary text-primary-foreground rounded-tr-sm shadow-glow font-medium'
      }`}>
        {children}
      </div>
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <ChatBubble role="assistant">
      <div className="flex gap-1 items-center h-4">
        <motion.div className="w-1.5 h-1.5 rounded-full bg-foreground/40" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
        <motion.div className="w-1.5 h-1.5 rounded-full bg-foreground/40" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
        <motion.div className="w-1.5 h-1.5 rounded-full bg-foreground/40" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
      </div>
    </ChatBubble>
  )
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/chat/history')
      .then(res => res.json())
      .then(data => {
        if (data.messages) {
          setMessages(data.messages)
        }
        setIsLoading(false)
      })
      .catch(() => setIsLoading(false))
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, isTyping])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isTyping) return

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      created_at: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.content })
      })

      if (res.ok) {
        const data = await res.json()
        if (data.message) {
          setMessages(prev => [...prev, data.message])
        } else {
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'assistant',
            content: "Sorry, I couldn't save that message. Did you run the database migration?",
            created_at: new Date().toISOString()
          }])
        }
      } else {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'assistant',
          content: "I'm sorry, I'm having trouble connecting right now.",
          created_at: new Date().toISOString()
        }])
      }
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: "Network error. Please try again.",
        created_at: new Date().toISOString()
      }])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] md:min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl h-[85vh] max-h-[900px] glass-card flex flex-col overflow-hidden relative shadow-2xl">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center gap-3 shrink-0 bg-background/50 backdrop-blur-sm z-10">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 shadow-glow">
            <Sparkles size={18} className="text-primary" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-foreground">Aura</h2>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Your AI Companion
            </p>
          </div>
        </div>

        {/* Chat Feed */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col pb-6 custom-scrollbar"
        >
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <Sparkles className="animate-pulse-slow text-primary/50" size={32} />
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {messages.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center my-auto py-10">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 border border-primary/20">
                    <Sparkles size={24} className="text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">I'm here for you.</h3>
                  <p className="text-sm text-muted-foreground max-w-[250px] mx-auto">
                    I remember your check-ins and insights. Feel free to vent, reflect, or just talk about your day.
                  </p>
                </motion.div>
              )}
              {messages.map(msg => (
                <ChatBubble key={msg.id} role={msg.role}>
                  {msg.content}
                </ChatBubble>
              ))}
              {isTyping && <TypingIndicator key="typing" />}
            </AnimatePresence>
          )}
        </div>

        {/* Input */}
        <div className="p-4 bg-background/80 backdrop-blur-md border-t border-border mt-auto shrink-0 z-10">
          <form onSubmit={handleSubmit} className="flex items-center gap-3 relative">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={isTyping || isLoading}
              placeholder="Share what's on your mind..."
              className="flex-1 bg-muted/50 border border-border rounded-full px-5 py-3.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground"
            />
            <button 
              type="submit"
              disabled={!input.trim() || isTyping || isLoading}
              className="w-12 h-12 rounded-full btn-primary flex items-center justify-center shrink-0 disabled:opacity-50 shadow-glow"
            >
              <Send size={18} className="ml-0.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
