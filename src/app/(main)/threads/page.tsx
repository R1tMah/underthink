'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Thread, Trajectory } from '@/lib/types'

function trajectoryLabel(t: Trajectory) {
  const map: Record<Trajectory, { label: string; color: string }> = {
    rising:     { label: '↑ rising',     color: 'text-emerald-500' },
    stable:     { label: '→ stable',     color: 'text-zinc-400' },
    strained:   { label: '↘ strained',   color: 'text-amber-500' },
    recovering: { label: '↗ recovering', color: 'text-sky-500' },
    volatile:   { label: '⚡ volatile',   color: 'text-red-500' },
    uncertain:  { label: '~ uncertain',  color: 'text-zinc-400' },
  }
  return map[t] ?? { label: t, color: 'text-zinc-400' }
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const h = Math.floor(diff / 3600000)
  const d = Math.floor(diff / 86400000)
  if (h < 1) return 'just now'
  if (h < 24) return `${h}h ago`
  if (d < 7) return `${d}d ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function ThreadCard({ thread, isLast }: { thread: Thread; isLast: boolean }) {
  const { label, color } = trajectoryLabel(thread.trajectory)
  return (
    <div className="relative flex gap-0">
      {/* orchid thread line + knot */}
      <div className="flex flex-col items-center w-8 flex-shrink-0 pt-1">
        <div className="w-2 h-2 rounded-full bg-orchid flex-shrink-0 mt-1 z-10" />
        {!isLast && <div className="w-px flex-1 bg-orchid/20 mt-1" />}
      </div>

      {/* card */}
      <Link
        href={`/threads/${thread.id}`}
        className="flex-1 mb-4 group"
      >
        <div className="bg-white border border-zinc-100 rounded-2xl p-4 hover:border-orchid/30 hover:shadow-sm transition-all">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2">
              <span className="font-medium text-zinc-800 text-sm group-hover:text-orchid transition-colors">
                {thread.title}
              </span>
              <span className="text-[10px] font-medium text-zinc-300 uppercase tracking-wider px-1.5 py-0.5 bg-zinc-50 rounded-full border border-zinc-100">
                {thread.type === 'person' ? 'person' : 'domain'}
              </span>
            </div>
            <span className={`text-[11px] font-medium flex-shrink-0 ${color}`}>{label}</span>
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2 mb-2">{thread.recent_pulse}</p>
          <p className="text-[10px] text-zinc-300 font-mono">{timeAgo(thread.updated_at)}</p>
        </div>
      </Link>
    </div>
  )
}

export default function ThreadsPage() {
  const [threads, setThreads] = useState<Thread[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/threads')
      .then(r => r.json())
      .then(data => { setThreads(data); setLoading(false) })
  }, [])

  const personThreads = threads.filter(t => t.type === 'person')
  const domainThreads = threads.filter(t => t.type === 'domain')

  return (
    <div className="max-w-lg mx-auto px-5 pt-12 pb-6">
      <div className="mb-8">
        <h1 className="text-[13px] font-medium tracking-widest text-zinc-400 uppercase">underthink</h1>
        <p className="text-xl font-semibold text-zinc-800 mt-2">Your threads</p>
      </div>

      {loading ? (
        <div className="flex justify-center pt-16">
          <div className="w-5 h-5 border-2 border-orchid/30 border-t-orchid rounded-full animate-spin" />
        </div>
      ) : (
        <div>
          {personThreads.length > 0 && (
            <div className="mb-8">
              <p className="text-[10px] font-medium tracking-widest text-zinc-300 uppercase mb-4 pl-8">People</p>
              {personThreads.map((t, i) => (
                <ThreadCard key={t.id} thread={t} isLast={i === personThreads.length - 1} />
              ))}
            </div>
          )}

          {domainThreads.length > 0 && (
            <div>
              <p className="text-[10px] font-medium tracking-widest text-zinc-300 uppercase mb-4 pl-8">Domains</p>
              {domainThreads.map((t, i) => (
                <ThreadCard key={t.id} thread={t} isLast={i === domainThreads.length - 1} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
