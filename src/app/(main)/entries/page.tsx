'use client'

import { useEffect, useState } from 'react'
import type { Entry } from '@/lib/types'

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function EntryCard({ entry }: { entry: Entry }) {
  const [expanded, setExpanded] = useState(false)
  const preview = entry.raw_text.slice(0, 220)
  const isLong = entry.raw_text.length > 220

  return (
    <div className="border-b border-zinc-100 py-6 first:pt-0">
      <p className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest mb-3">
        {formatDate(entry.date)}
      </p>
      <p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-wrap">
        {expanded ? entry.raw_text : preview}
        {!expanded && isLong && '…'}
      </p>
      {isLong && (
        <button
          onClick={() => setExpanded(e => !e)}
          className="mt-2 text-xs text-zinc-300 hover:text-orchid transition-colors"
        >
          {expanded ? 'collapse' : 'read more'}
        </button>
      )}
    </div>
  )
}

export default function EntriesPage() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/entries')
      .then(r => r.json())
      .then(data => { setEntries(data); setLoading(false) })
  }, [])

  return (
    <div className="max-w-lg mx-auto px-5 pt-12 pb-6">
      <div className="mb-8">
        <h1 className="text-[13px] font-medium tracking-widest text-zinc-400 uppercase">underthink</h1>
        <p className="text-xl font-semibold text-zinc-800 mt-2">Journal</p>
        {!loading && (
          <p className="text-xs text-zinc-400 mt-1">{entries.length} entries</p>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center pt-16">
          <div className="w-5 h-5 border-2 border-orchid/30 border-t-orchid rounded-full animate-spin" />
        </div>
      ) : entries.length === 0 ? (
        <p className="text-sm text-zinc-400 text-center pt-16">No entries yet.</p>
      ) : (
        <div>
          {entries.map(entry => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  )
}
