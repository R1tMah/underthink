'use client'

import { useState, useRef } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

const SUGGESTIONS = [
  "What patterns are showing up lately?",
  "What's been going on with sleep?",
  "Summarize my Sanchitha thread.",
  "What changed this week?",
]

export default function InsightPage() {
  const [query, setQuery] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  async function handleAsk() {
    if (!query.trim()) return
    setLoading(true)
    setResponse('')

    const res = await fetch('/api/insight', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    })
    const data = await res.json()
    setResponse(data.response)
    setLoading(false)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleAsk()
    }
  }

  function useSuggestion(s: string) {
    setQuery(s)
    textareaRef.current?.focus()
  }

  return (
    <div className="max-w-lg mx-auto px-5 pt-12 pb-6">
      <div className="mb-8">
        <h1 className="text-[13px] font-medium tracking-widest text-zinc-400 uppercase">underthink</h1>
        <p className="text-xl font-semibold text-zinc-800 mt-2">Ask anything</p>
        <p className="text-xs text-zinc-400 mt-1">Evidence-based answers from your threads.</p>
      </div>

      {/* suggestions */}
      {!response && !loading && (
        <div className="flex flex-wrap gap-2 mb-6">
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => useSuggestion(s)}
              className="text-xs px-3 py-1.5 rounded-full border border-zinc-100 text-zinc-400 hover:border-orchid/30 hover:text-orchid transition-colors text-left"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* query input */}
      <div className="mb-4">
        <Textarea
          ref={textareaRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="What do you want to understand?"
          className="resize-none border-0 border-b border-zinc-100 rounded-none bg-transparent text-sm text-zinc-700 placeholder:text-zinc-300 focus-visible:ring-0 focus-visible:border-orchid/40 px-0 py-2 min-h-[80px] transition-colors"
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-[10px] text-zinc-300">⌘ + Enter to ask</span>
          <Button
            onClick={handleAsk}
            disabled={!query.trim() || loading}
            className="bg-orchid hover:bg-orchid/90 text-white rounded-full px-5 py-1.5 text-sm font-medium disabled:opacity-30 transition-all"
          >
            {loading ? 'Thinking...' : 'Ask →'}
          </Button>
        </div>
      </div>

      {/* response */}
      {loading && (
        <div className="flex items-center gap-3 py-8">
          <div className="w-4 h-4 border-2 border-orchid/30 border-t-orchid rounded-full animate-spin" />
          <p className="text-xs text-zinc-400 animate-pulse">Pulling from your threads...</p>
        </div>
      )}

      {response && !loading && (
        <div className="mt-6 animate-fade-up">
          <div className="border-l-2 border-orchid/20 pl-4">
            <div className="prose prose-sm max-w-none">
              {response.split('\n\n').map((para, i) => {
                if (para.startsWith('**') || para.includes('**')) {
                  return (
                    <p key={i} className="text-sm text-zinc-700 leading-relaxed mb-4"
                      dangerouslySetInnerHTML={{
                        __html: para
                          .replace(/\*\*(.*?)\*\*/g, '<strong class="text-zinc-800">$1</strong>')
                          .replace(/\n/g, '<br />'),
                      }}
                    />
                  )
                }
                return (
                  <p key={i} className="text-sm text-zinc-600 leading-relaxed mb-4">
                    {para}
                  </p>
                )
              })}
            </div>
          </div>

          <button
            onClick={() => { setResponse(''); setQuery('') }}
            className="text-xs text-zinc-300 hover:text-zinc-500 transition-colors mt-4"
          >
            ← Ask something else
          </button>
        </div>
      )}
    </div>
  )
}
