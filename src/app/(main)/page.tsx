'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import type { Recap } from '@/lib/types'

type Phase = 'write' | 'confirm' | 'processing' | 'recap'


function todayISO() {
  return new Date().toISOString().split('T')[0]
}

function formatDisplay(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  })
}

export default function ReflectPage() {
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<Phase>('write')
  const [statusMsg, setStatusMsg] = useState('')
  const [recap, setRecap] = useState<Recap | null>(null)
  const [streamedThreads, setStreamedThreads] = useState<string[]>([])
  const [entryDate, setEntryDate] = useState(todayISO())
  const [editingDate, setEditingDate] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  async function handleSubmit() {
    if (!text.trim()) return
    setPhase('processing')
    setStreamedThreads([])

    const res = await fetch('/api/entry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw_text: text, date: entryDate }),
    })

    if (!res.body) return
    const reader = res.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const lines = decoder.decode(value).split('\n').filter(Boolean)
      for (const line of lines) {
        try {
          const event = JSON.parse(line)
          if (event.type === 'status') {
            setStatusMsg(event.message)
          } else if (event.type === 'recap') {
            setRecap(event.data)
            // stream thread names one by one
            for (const thread of event.data.threads_updated) {
              await new Promise(r => setTimeout(r, 180))
              setStreamedThreads(prev => [...prev, thread])
            }
            setPhase('recap')
          }
        } catch { /* partial chunk */ }
      }
    }
  }

  if (phase === 'write') {
    return (
      <div className="max-w-lg mx-auto px-5 pt-12 pb-6 flex flex-col min-h-screen">
        <div className="mb-10">
          <h1 className="text-[13px] font-medium tracking-widest text-zinc-400 uppercase">underthink</h1>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="mb-3">
            {editingDate ? (
              <input
                type="date"
                value={entryDate}
                max={todayISO()}
                onChange={e => { setEntryDate(e.target.value); setEditingDate(false) }}
                onBlur={() => setEditingDate(false)}
                autoFocus
                className="text-xs text-zinc-400 font-mono bg-transparent border-b border-orchid/40 outline-none pb-0.5"
              />
            ) : (
              <button
                onClick={() => setEditingDate(true)}
                className="text-xs text-zinc-400 font-mono hover:text-orchid transition-colors group"
              >
                {formatDisplay(entryDate)}
                <span className="ml-1.5 text-zinc-200 group-hover:text-orchid/50 text-[10px]">edit</span>
              </button>
            )}
          </div>
          <Textarea
            ref={textareaRef}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="What happened today?"
            className="flex-1 min-h-[320px] resize-none border-0 border-b border-zinc-100 rounded-none bg-transparent text-[16px] leading-relaxed text-zinc-800 placeholder:text-zinc-300 focus-visible:ring-0 focus-visible:border-orchid/40 px-0 py-2 transition-colors"
            autoFocus
          />

          <div className="mt-6 flex items-center justify-between">
            <span className="text-xs text-zinc-300 font-mono">{text.length > 0 ? `${text.split(/\s+/).filter(Boolean).length} words` : ''}</span>
            <Button
              onClick={() => setPhase('confirm')}
              disabled={!text.trim()}
              className="bg-orchid hover:bg-orchid/90 text-white rounded-full px-6 py-2 text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Done →
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'confirm') {
    const wordCount = text.split(/\s+/).filter(Boolean).length
    return (
      <div className="max-w-lg mx-auto px-5 pt-12 pb-6 flex flex-col min-h-screen animate-fade-up">
        <div className="mb-10">
          <h1 className="text-[13px] font-medium tracking-widest text-zinc-400 uppercase">underthink</h1>
        </div>
        <div className="flex-1 flex flex-col justify-center gap-8">
          <div>
            <p className="text-xl font-semibold text-zinc-800 mb-1">Done for {entryDate === todayISO() ? 'today' : formatDisplay(entryDate)}?</p>
            <p className="text-xs text-zinc-400 font-mono">{formatDisplay(entryDate)} · {wordCount} words</p>
          </div>
          <div className="border-l-2 border-zinc-100 pl-4">
            <p className="text-sm text-zinc-500 leading-relaxed line-clamp-4">{text}</p>
          </div>
          <div className="flex flex-col gap-3">
            <Button
              onClick={handleSubmit}
              className="bg-orchid hover:bg-orchid/90 text-white rounded-full px-6 py-2.5 text-sm font-medium w-full transition-all"
            >
              Yes, submit
            </Button>
            <button
              onClick={() => setPhase('write')}
              className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors text-center"
            >
              ← Keep writing
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'processing') {
    return (
      <div className="max-w-lg mx-auto px-5 pt-12 pb-6 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-6 h-6 border-2 border-orchid/30 border-t-orchid rounded-full animate-spin" />
          <p className="text-sm text-zinc-400 animate-pulse">{statusMsg}</p>
        </div>
      </div>
    )
  }

  if (phase === 'recap' && recap) {
    return (
      <div className="max-w-lg mx-auto px-5 pt-12 pb-6 animate-fade-up">
        <div className="mb-8">
          <h1 className="text-[13px] font-medium tracking-widest text-zinc-400 uppercase">underthink</h1>
        </div>

        <div className="space-y-8">
          {/* event count */}
          <div>
            <p className="text-2xl font-semibold text-zinc-800">
              {recap.events_count} events extracted
            </p>
            <p className="text-sm text-zinc-400 mt-1">{today}</p>
          </div>

          {/* threads */}
          <div>
            <p className="text-xs font-medium tracking-widest text-zinc-400 uppercase mb-3">Threads updated</p>
            <div className="flex flex-wrap gap-2">
              {streamedThreads.map((t, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orchid/8 text-orchid text-xs font-medium border border-orchid/15 animate-fade-up"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* tone */}
          <div>
            <p className="text-xs font-medium tracking-widest text-zinc-400 uppercase mb-2">Dominant tone</p>
            <p className="text-sm text-zinc-600 italic">{recap.dominant_tone}</p>
          </div>

          {/* patterns */}
          {recap.patterns.length > 0 && (
            <div>
              <p className="text-xs font-medium tracking-widest text-zinc-400 uppercase mb-2">Patterns</p>
              <ul className="space-y-2">
                {recap.patterns.map((p, i) => (
                  <li key={i} className="text-sm text-zinc-600 flex gap-2">
                    <span className="text-orchid mt-0.5 flex-shrink-0">·</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* uncertainty */}
          {recap.uncertainty_note && (
            <div className="border-l-2 border-zinc-100 pl-4">
              <p className="text-xs font-medium tracking-widest text-zinc-400 uppercase mb-1">Uncertainty</p>
              <p className="text-sm text-zinc-500">{recap.uncertainty_note}</p>
            </div>
          )}

          {/* spiral prompt */}
          {recap.spiral_detected && recap.spiral_thread_title && (
            <div className="bg-orchid/6 border border-orchid/15 rounded-2xl p-5 animate-fade-up">
              <p className="text-sm text-zinc-700 leading-relaxed">
                Looks like you might be stuck on the{' '}
                <span className="text-orchid font-medium">{recap.spiral_thread_title}</span>{' '}
                thread. Want to work through it without asking anyone else?
              </p>
              <Link
                href={`/decide?thread=${recap.spiral_thread_id}`}
                className="inline-flex mt-3 items-center gap-1.5 text-sm font-medium text-orchid hover:text-orchid/80 transition-colors"
              >
                Work through it →
              </Link>
            </div>
          )}

          {/* new entry */}
          <button
            onClick={() => { setText(''); setPhase('write'); setRecap(null); setStreamedThreads([]); setEntryDate(todayISO()) }}
            className="text-xs text-zinc-300 hover:text-zinc-500 transition-colors"
          >
            ← Write another entry
          </button>
        </div>
      </div>
    )
  }

  return null
}
