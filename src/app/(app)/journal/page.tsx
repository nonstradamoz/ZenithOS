'use client'

import { useState, useRef, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { JournalEntry } from '@/types'
import { BookOpen, Plus, Loader2, Sparkles, X, Check, PenTool } from 'lucide-react'
import { formatDate } from '@/lib/utils'

function SentimentBadge({ label }: { label: string }) {
  const colors: Record<string, string> = {
    positive: 'text-primary bg-primary/10 border-primary/20',
    negative: 'text-destructive bg-destructive/10 border-destructive/20',
    neutral: 'text-muted-foreground bg-muted border-border',
    mixed: 'text-accent-foreground bg-accent border-accent/20',
  }
  const colorClass = colors[label] || 'text-muted-foreground bg-muted border-border'
  return (
    <span className={`text-[10px] font-mono uppercase font-semibold tracking-wider px-2 py-0.5 rounded-md border ${colorClass}`}>
      {label}
    </span>
  )
}

export default function JournalPage() {
  const supabase = createClient()
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [showEditor, setShowEditor] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [selected, setSelected] = useState<JournalEntry | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => { loadEntries() }, [])

  async function loadEntries() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('written_at', { ascending: false })
    setEntries(data || [])
  }

  async function analyzeJournal(entryId: string, entryContent: string): Promise<void> {
    setAnalyzing(true)
    try {
      const res = await fetch('/api/journal/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryId, content: entryContent }),
      })
      if (res.ok) await loadEntries()
    } catch { /* optional */ }
    setAnalyzing(false)
  }

  async function handleSave() {
    if (!content.trim()) return
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }

    const { data: entry, error } = await supabase.from('journal_entries').insert({
      user_id: user.id,
      title: title.trim() || `Reflection — ${formatDate(new Date(), 'short')}`,
      content,
      word_count: content.split(/\s+/).filter(Boolean).length,
    }).select().single()

    if (!error && entry) {
      setTitle('')
      setContent('')
      setShowEditor(false)
      await loadEntries()
      analyzeJournal(entry.id, entry.content)
    }
    setSaving(false)
  }

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [content])

  return (
    <div className="page-shell flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-semibold text-foreground">Journal</h1>
          <p className="text-muted-foreground text-sm mt-1">Reflect, write, and explore AI-powered patterns</p>
        </div>

        {!showEditor && (
          <button
            onClick={() => {
              setShowEditor(true)
              setSelected(null)
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold btn-primary"
          >
            <Plus size={16} />
            <span>Draft New Entry</span>
          </button>
        )}
      </div>

      {/* DUAL PANE SPLIT CONTAINER */}
      <div className="flex-grow flex flex-col lg:flex-row gap-6 items-stretch overflow-hidden min-h-[500px]">
        
        {/* LEFT COMPONENT: HISTORICAL GALLERY */}
        <div className="w-full lg:w-[35%] flex flex-col gap-3 overflow-y-auto pr-2">
          <p className="section-label mb-2">Entries</p>

          {entries.length === 0 && !showEditor && (
            <div className="text-center py-16 glass-card flex flex-col items-center justify-center p-6">
              <BookOpen size={36} className="mb-4 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">Database empty</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">Create a new entry to begin AI analytical processing.</p>
            </div>
          )}

          {entries.map((entry) => {
            const isSelected = selected?.id === entry.id
            return (
              <div
                key={entry.id}
                onClick={() => {
                  setSelected(entry)
                  setShowEditor(false)
                }}
                className={`p-4 cursor-pointer rounded-xl transition-all duration-200 border ${
                  isSelected
                    ? 'border-primary/40 bg-primary/10 shadow-glow'
                    : 'glass-card hover:border-primary/25'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm mb-1 truncate text-foreground">{entry.title}</h3>
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1.5">
                      <span>{formatDate(entry.written_at, 'relative')}</span>
                      <span>·</span>
                      <span>{entry.word_count} Words</span>
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{entry.content}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    {entry.sentiment_label && <SentimentBadge label={entry.sentiment_label} />}
                    <div className="flex flex-col gap-1 items-end mt-1">
                      {entry.themes?.slice(0, 2).map(t => (
                        <span key={t} className="text-[10px] font-mono bg-background border border-border text-muted-foreground px-1.5 py-0.5 rounded-md">#{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* RIGHT COMPONENT: WORKSPACE */}
        <div className="flex-grow w-full lg:w-[65%] flex flex-col min-h-[400px]">
          
          {/* Case A: Typewriter Writing Slate */}
          {showEditor && (
            <div className="flex-grow flex flex-col p-6 md:p-8 glass-card">
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Reflection title (Optional)"
                className="w-full bg-transparent border-none border-b border-border text-xl font-bold text-foreground pb-3 mb-5 focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground"
              />

              <div className="flex-grow overflow-y-auto max-h-[300px] mb-4 pr-1">
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="Draft your thoughts..."
                  className="w-full bg-transparent text-foreground text-sm leading-relaxed resize-none outline-none placeholder:text-muted-foreground"
                />
              </div>

              <div className="flex items-center justify-between mt-auto pt-5 border-t border-border">
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
                  {content.split(/\s+/).filter(Boolean).length} Words
                </span>
                
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setShowEditor(false)
                      setTitle('')
                      setContent('')
                    }}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <X size={16} />
                    <span>Discard</span>
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving || !content.trim()}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold btn-primary disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Sparkles size={16} />
                    )}
                    <span>Save Reflection</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Case B: AI Analysis Dossier Card */}
          {selected && !showEditor && (
            <div className="flex-grow flex flex-col p-6 md:p-8 glass-card overflow-y-auto max-h-[500px]">
              <div className="flex items-center justify-between mb-5 border-b border-border pb-4">
                <button
                  onClick={() => setSelected(null)}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                >
                  <span>← Close</span>
                </button>
                {selected.sentiment_label && <SentimentBadge label={selected.sentiment_label} />}
              </div>

              <h2 className="text-2xl font-bold text-foreground">{selected.title}</h2>
              <p className="text-xs text-muted-foreground mb-6 mt-2 flex items-center gap-1.5">
                <span>{formatDate(selected.written_at, 'long')}</span>
                <span>·</span>
                <span>{selected.word_count} Words</span>
              </p>

              <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap mb-8 bg-muted border border-border p-5 rounded-lg">
                {selected.content}
              </p>

              {selected.ai_analysis && (
                <div className="space-y-6 pt-6 border-t border-border">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center text-primary">
                      <Sparkles size={16} />
                    </div>
                    <p className="text-sm font-bold text-foreground">AI Analytics</p>
                  </div>

                  {selected.themes?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selected.themes.map(t => (
                        <span key={t} className="text-xs px-2.5 py-1 rounded-md bg-muted text-foreground border border-border">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="space-y-3">
                    {selected.ai_analysis.insights?.map((ins, i) => (
                      <div key={i} className="text-sm text-foreground flex items-start gap-2.5">
                        <span className="text-primary mt-0.5">•</span>
                        <span>{ins}</span>
                      </div>
                    ))}
                  </div>

                  {selected.ai_analysis.actionable?.length > 0 && (
                    <div className="rounded-lg p-5 border border-border bg-card shadow-sm">
                      <p className="text-xs font-bold text-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
                        <Check size={14} className="text-primary" />
                        <span>Actionable Steps</span>
                      </p>
                      <div className="space-y-2">
                        {selected.ai_analysis.actionable.map((a, i) => (
                          <p key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="text-primary mt-0.5">-</span>
                            <span>{a}</span>
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {analyzing && (
                <div className="flex items-center justify-center gap-2.5 mt-6 text-sm text-muted-foreground py-4 border-t border-border">
                  <Loader2 size={16} className="animate-spin text-primary" />
                  <span>Analyzing reflection...</span>
                </div>
              )}
            </div>
          )}

          {/* Case C: Elegant Empty Workspace */}
          {!selected && !showEditor && (
            <div className="flex-grow flex flex-col items-center justify-center glass-card p-8 text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center bg-muted text-muted-foreground mb-5">
                <PenTool size={28} />
              </div>
              <h3 className="font-display font-semibold text-foreground text-lg">Select or draft a reflection</h3>
              <p className="text-muted-foreground text-sm max-w-sm mt-2">
                Open an existing journal entry to review AI insights, or create a new entry.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
