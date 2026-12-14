'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { MoodLabel } from '@/types'
import {
  Check, Sparkles, Send, Sun, Flame, Target, Waves, Sunrise,
  Heart, Circle, Cloud, Zap, AlertCircle, CloudRain, Wind,
  type LucideIcon,
} from 'lucide-react'
import { useUIStore } from '@/stores/ui.store'

const MOODS: Array<{ label: MoodLabel; Icon: LucideIcon; description: string }> = [
  { label: 'joyful',      Icon: Sun,         description: 'Feeling great' },
  { label: 'energized',   Icon: Flame,       description: 'High energy' },
  { label: 'focused',     Icon: Target,      description: 'Sharp & clear' },
  { label: 'calm',        Icon: Waves,       description: 'At peace' },
  { label: 'hopeful',     Icon: Sunrise,     description: 'Optimistic' },
  { label: 'grateful',    Icon: Heart,       description: 'Appreciative' },
  { label: 'neutral',     Icon: Circle,      description: 'Just okay' },
  { label: 'drained',     Icon: Cloud,       description: 'Low energy' },
  { label: 'anxious',     Icon: Zap,         description: 'On edge' },
  { label: 'overwhelmed', Icon: AlertCircle, description: 'Too much' },
  { label: 'sad',         Icon: CloudRain,   description: 'Down today' },
  { label: 'angry',       Icon: Wind,        description: 'Frustrated' },
]

const CONTEXT_TAGS = [
  'after-workout', 'bad-sleep', 'great-sleep', 'meeting-heavy',
  'creative-work', 'deep-work', 'social-day', 'alone-time',
  'good-news', 'stressful-deadline', 'rest-day', 'outdoor-time',
]

function getMoodScore(label: MoodLabel): number {
  const map: Record<MoodLabel, number> = {
    joyful: 9, energized: 8, focused: 8, calm: 7, hopeful: 7, grateful: 8,
    neutral: 5, drained: 3, anxious: 4, overwhelmed: 3, sad: 3, angry: 4,
  }
  return map[label] ?? 5
}

function ChatBubble({ role, children, avatar = true, className = '' }: { role: 'bot'|'user', children: React.ReactNode, avatar?: boolean, className?: string }) {
  const isBot = role === 'bot'
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex w-full ${isBot ? 'justify-start' : 'justify-end'} mb-4`}
    >
      {isBot && avatar ? (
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
      } ${className}`}>
        {children}
      </div>
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <ChatBubble role="bot">
      <div className="flex gap-1 items-center h-4">
        <motion.div className="w-1.5 h-1.5 rounded-full bg-foreground/40" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
        <motion.div className="w-1.5 h-1.5 rounded-full bg-foreground/40" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
        <motion.div className="w-1.5 h-1.5 rounded-full bg-foreground/40" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
      </div>
    </ChatBubble>
  )
}

function MetricSlider({ label, value, onChange }: { label: string, value: number, onChange: (v: number) => void }) {
  return (
    <div className="mb-4 last:mb-0">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-foreground/80">{label}</span>
        <span className="font-display font-semibold text-sm text-primary">{value}</span>
      </div>
      <input
        type="range" min={1} max={10} step={1} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full cursor-pointer h-1.5 bg-muted rounded-full appearance-none accent-primary"
      />
    </div>
  )
}

type ChatItem = {
  id: string
  type: 'bot' | 'user' | 'widget-mood' | 'widget-metrics' | 'widget-context' | 'widget-notes' | 'typing' | 'loading' | 'done' | 'error'
  content?: string
}

export default function CheckInPage() {
  const router = useRouter()
  const supabase = createClient()
  const syncModeFromCheckin = useUIStore(s => s.syncModeFromCheckin)

  // Form State
  const [mood, setMood] = useState<MoodLabel | null>(null)
  const [energy, setEnergy] = useState(6)
  const [focus, setFocus] = useState(6)
  const [stress, setStress] = useState(4)
  const [contextTags, setContextTags] = useState<string[]>([])
  
  // Custom Chat Feed State
  const [feed, setFeed] = useState<ChatItem[]>([
    { id: 'b1', type: 'bot', content: 'Hi there! How are you feeling right now? You can select an option below or just type your thoughts to me.' },
    { id: 'w0', type: 'widget-mood' }
  ])
  const [chatInput, setChatInput] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }, [feed])

  // Feed Helpers
  const addFeed = (items: ChatItem[]) => setFeed(prev => [...prev, ...items])
  const removeWidget = () => setFeed(prev => prev.filter(i => !i.type.startsWith('widget')))
  const removeTyping = () => setFeed(prev => prev.filter(i => i.type !== 'typing'))

  // --- Manual Handlers ---
  const handleMoodSelect = (m: MoodLabel) => {
    setMood(m)
    removeWidget()
    addFeed([
      { id: Date.now().toString(), type: 'user', content: `Mood: ${m}` },
      { id: 'typ1', type: 'typing' }
    ])
    setTimeout(() => {
      removeTyping()
      addFeed([
        { id: Date.now().toString() + 'b', type: 'bot', content: "Got it. How are your energy and focus holding up today?" },
        { id: 'w1', type: 'widget-metrics' }
      ])
    }, 800)
  }

  const handleMetricsConfirm = () => {
    removeWidget()
    addFeed([
      { id: Date.now().toString(), type: 'user', content: `Energy: ${energy} | Focus: ${focus} | Stress: ${stress}` },
      { id: 'typ2', type: 'typing' }
    ])
    setTimeout(() => {
      removeTyping()
      addFeed([
        { id: Date.now().toString() + 'b', type: 'bot', content: "Were there any specific things that shaped your day? Like a good workout or a heavy meeting?" },
        { id: 'w2', type: 'widget-context' }
      ])
    }, 800)
  }

  const handleContextConfirm = () => {
    removeWidget()
    const content = contextTags.length > 0 ? contextTags.map(t => t.replace(/-/g, ' ')).join(', ') : 'No specific context.'
    addFeed([
      { id: Date.now().toString(), type: 'user', content },
      { id: 'typ3', type: 'typing' }
    ])
    setTimeout(() => {
      removeTyping()
      addFeed([
        { id: Date.now().toString() + 'b', type: 'bot', content: "Almost done! Anything else on your mind you want to vent or reflect on before we wrap up?" },
        { id: 'w3', type: 'widget-notes' }
      ])
    }, 800)
  }

  // --- AI Chat Parsing ---
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || isProcessing) return
    const msg = chatInput.trim()
    setChatInput('')
    setIsProcessing(true)

    // Identify what step we were on to restore it if it fails
    const lastWidget = feed.find(i => i.type.startsWith('widget'))?.type || 'widget-mood'
    
    removeWidget()
    addFeed([
      { id: Date.now().toString(), type: 'user', content: msg },
      { id: 'typX', type: 'typing' }
    ])

    try {
      const currentState = { mood, energy, focus, stress, contextTags }
      const res = await fetch('/api/checkin/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, currentState })
      })

      removeTyping()
      
      if (res.ok) {
        const { updates, reply, advanceToStep } = await res.json()
        
        // Update State
        if (updates.mood) setMood(updates.mood as MoodLabel)
        if (updates.energy) setEnergy(updates.energy)
        if (updates.focus) setFocus(updates.focus)
        if (updates.stress) setStress(updates.stress)
        if (updates.contextTags?.length) {
          setContextTags(prev => Array.from(new Set([...prev, ...updates.contextTags])))
        }

        // Reply
        addFeed([{ id: Date.now().toString() + 'r', type: 'bot', content: reply }])

        // Add correct widget based on what's missing
        if (advanceToStep === 0) addFeed([{ id: 'w0', type: 'widget-mood' }])
        else if (advanceToStep === 1) addFeed([{ id: 'w1', type: 'widget-metrics' }])
        else if (advanceToStep === 2) addFeed([{ id: 'w2', type: 'widget-context' }])
        else addFeed([{ id: 'w3', type: 'widget-notes' }])

      } else {
        addFeed([{ id: Date.now().toString() + 'e', type: 'bot', content: "Sorry, I had trouble parsing that. Let's stick to the options for a moment." }])
        addFeed([{ id: 'wf', type: lastWidget as ChatItem['type'] }])
      }
    } catch {
      removeTyping()
      addFeed([{ id: Date.now().toString() + 'n', type: 'bot', content: "I'm having network issues. Let's continue manually." }])
      addFeed([{ id: 'wf', type: lastWidget as ChatItem['type'] }])
    }
    
    setIsProcessing(false)
  }

  // --- Final Submission ---
  const handleFinalSubmit = async () => {
    if (!mood) {
      alert("Please select a mood before finishing!")
      return
    }
    setIsProcessing(true)
    removeWidget()
    addFeed([{ id: 'load', type: 'loading', content: 'Logging check-in & generating reflection...' }])
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      removeWidget()
      addFeed([{ id: 'err', type: 'error', content: 'Authentication error. Please log in again.' }])
      setIsProcessing(false)
      return
    }

    const checkinData = {
      user_id: user.id,
      mood: getMoodScore(mood),
      energy,
      focus,
      stress,
      mood_label: mood,
      context_tags: contextTags,
      notes: '', // If we want to capture the whole chat history as notes, we could!
    }

    // Capture the entire chat as 'notes' for the backend
    const fullChatLog = feed.filter(f => f.type === 'user').map(f => f.content).join(' | ')
    checkinData.notes = fullChatLog

    // Failsafe profile
    await supabase.from('profiles').upsert({ 
      id: user.id, 
      display_name: user.user_metadata?.display_name || user.email?.split('@')[0] || 'User',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    }, { onConflict: 'id' })

    const { data: checkin, error } = await supabase
      .from('checkins')
      .insert(checkinData)
      .select()
      .single()

    if (error || !checkin) {
      setFeed(prev => prev.filter(i => i.type !== 'loading'))
      addFeed([{ id: 'err', type: 'error', content: 'Failed to save check-in: ' + error?.message }])
      setIsProcessing(false)
      return
    }

    syncModeFromCheckin(checkin)

    // Generate reflection
    try {
      const res = await fetch('/api/reflections/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkinId: checkin.id }),
      })
      
      setFeed(prev => prev.filter(i => i.type !== 'loading'))
      
      if (res.ok) {
        const { reflection } = await res.json()
        await supabase.from('checkins').update({ ai_reflection: reflection }).eq('id', checkin.id)
        addFeed([
          { id: 'done1', type: 'done', content: 'Check-in successfully logged!' },
          { id: 'done2', type: 'bot', content: reflection }
        ])
      } else {
        addFeed([{ id: 'done1', type: 'done', content: "Check-in logged! (I couldn't generate a reflection this time)." }])
      }
    } catch (err) {
      setFeed(prev => prev.filter(i => i.type !== 'loading'))
      addFeed([{ id: 'done1', type: 'done', content: "Check-in logged! (I couldn't generate a reflection this time)." }])
    }

    setTimeout(() => router.push('/dashboard'), 4000)
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] md:min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg h-[85vh] max-h-[850px] glass-card flex flex-col overflow-hidden relative shadow-2xl">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center gap-3 shrink-0 bg-background/50 backdrop-blur-sm z-10">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 shadow-glow">
            <Sparkles size={18} className="text-primary" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-foreground">Zenith Guide</h2>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> AI Assistant Online
            </p>
          </div>
        </div>

        {/* Chat Feed */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col pb-6 custom-scrollbar"
        >
          <AnimatePresence mode="popLayout">
            {feed.map(item => {
              if (item.type === 'bot' || item.type === 'user') {
                return <ChatBubble key={item.id} role={item.type} avatar={item.type === 'bot'}>{item.content}</ChatBubble>
              }
              if (item.type === 'typing') {
                return <TypingIndicator key={item.id} />
              }
              if (item.type === 'loading') {
                return (
                  <ChatBubble key={item.id} role="bot" avatar={true}>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Sparkles size={14} className="animate-pulse-slow text-primary" />
                      <span>{item.content}</span>
                    </div>
                  </ChatBubble>
                )
              }
              if (item.type === 'done') {
                return (
                  <ChatBubble key={item.id} role="bot" avatar={true}>
                    <div className="font-medium text-foreground flex items-center gap-2">
                      <Check size={16} className="text-green-500" /> {item.content}
                    </div>
                  </ChatBubble>
                )
              }
              if (item.type === 'error') {
                return (
                  <ChatBubble key={item.id} role="bot" className="border border-red-500/50 bg-red-500/10 text-red-500">
                    {item.content}
                  </ChatBubble>
                )
              }
              
              // Widgets
              if (item.type === 'widget-mood') {
                return (
                  <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="ml-11 mb-6 mr-4">
                    <div className="grid grid-cols-3 gap-2">
                      {MOODS.map(({ label, Icon }) => (
                        <button
                          key={label}
                          onClick={() => handleMoodSelect(label)}
                          className={`p-3 rounded-xl border transition-colors flex flex-col items-center justify-center gap-1.5 shadow-sm ${
                            mood === label ? 'border-primary bg-primary/20 shadow-glow' : 'border-border bg-background/50 hover:border-primary/50 hover:bg-primary/10'
                          }`}
                        >
                          <Icon size={18} className="text-primary" />
                          <span className="text-[11px] font-medium capitalize text-foreground">{label}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )
              }

              if (item.type === 'widget-metrics') {
                return (
                  <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="ml-11 mb-6 mr-4 glass-card p-5">
                    <MetricSlider label="Energy" value={energy} onChange={setEnergy} />
                    <MetricSlider label="Focus" value={focus} onChange={setFocus} />
                    <MetricSlider label="Stress" value={stress} onChange={setStress} />
                    <button onClick={handleMetricsConfirm} className="w-full mt-4 py-2.5 rounded-lg btn-primary font-medium text-sm">
                      Confirm Metrics
                    </button>
                  </motion.div>
                )
              }

              if (item.type === 'widget-context') {
                return (
                  <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="ml-11 mb-6 mr-4 glass-card p-5">
                    <div className="flex flex-wrap gap-2 mb-4">
                      {CONTEXT_TAGS.map(tag => (
                        <button
                          key={tag}
                          onClick={() => setContextTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                            contextTags.includes(tag) ? 'bg-primary/20 border-primary text-primary' : 'border-border text-muted-foreground hover:border-primary/50'
                          }`}
                        >
                          {tag.replace(/-/g, ' ')}
                        </button>
                      ))}
                    </div>
                    <button onClick={handleContextConfirm} className="w-full py-2.5 rounded-lg btn-primary font-medium text-sm">
                      {contextTags.length > 0 ? 'Confirm Tags' : 'Skip Tags'}
                    </button>
                  </motion.div>
                )
              }

              if (item.type === 'widget-notes') {
                return (
                  <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="ml-11 mb-6 mr-4">
                    <button onClick={handleFinalSubmit} className="w-full py-3 rounded-xl btn-primary font-semibold text-sm shadow-glow flex items-center justify-center gap-2">
                      <Check size={16} /> Finish Check-in
                    </button>
                  </motion.div>
                )
              }
              
              return null
            })}
          </AnimatePresence>
        </div>

        {/* Permanent Chat Input */}
        <div className="p-4 bg-background/80 backdrop-blur-md border-t border-border mt-auto shrink-0 z-10">
          <form onSubmit={handleChatSubmit} className="flex items-center gap-3 relative">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              disabled={isProcessing || feed.some(i => i.type === 'loading' || i.type === 'done')}
              placeholder="Type anything (e.g., 'I slept terribly')"
              className="flex-1 bg-muted/50 border border-border rounded-full px-5 py-3.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground"
            />
            <button 
              type="submit"
              disabled={!chatInput.trim() || isProcessing || feed.some(i => i.type === 'loading' || i.type === 'done')}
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
