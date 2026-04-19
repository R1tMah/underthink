'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { use } from 'react'
import type { ThreadDetail, Trajectory } from '@/lib/types'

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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <p className="text-[10px] font-medium tracking-widest text-zinc-300 uppercase mb-3">{title}</p>
      {children}
    </div>
  )
}

export default function ThreadDetailPage(props: PageProps<'/threads/[id]'>) {
  const { id } = use(props.params)
  const [thread, setThread] = useState<ThreadDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/threads/${id}`)
      .then(r => r.json())
      .then(data => { setThread(data); setLoading(false) })
  }, [id])

  if (loading) {
    return (
      <div className="flex justify-center pt-24">
        <div className="w-5 h-5 border-2 border-orchid/30 border-t-orchid rounded-full animate-spin" />
      </div>
    )
  }

  if (!thread) {
    return (
      <div className="max-w-lg mx-auto px-5 pt-12 text-center">
        <p className="text-zinc-400 text-sm">Thread not found.</p>
        <Link href="/threads" className="text-orchid text-sm mt-2 inline-block">← Back to threads</Link>
      </div>
    )
  }

  const { label, color } = trajectoryLabel(thread.trajectory)

  return (
    <div className="max-w-lg mx-auto px-5 pt-10 pb-6 animate-fade-up">
      {/* back */}
      <Link href="/threads" className="text-xs text-zinc-400 hover:text-orchid transition-colors flex items-center gap-1 mb-8">
        ← threads
      </Link>

      {/* header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-800">{thread.title}</h1>
          <span className="text-[10px] font-medium text-zinc-300 uppercase tracking-wider">
            {thread.type === 'person' ? 'person' : 'domain'}
          </span>
        </div>
        <span className={`text-sm font-medium flex-shrink-0 mt-1 ${color}`}>{label}</span>
      </div>

      {/* summary */}
      <Section title="Summary">
        <p className="text-sm text-zinc-600 leading-relaxed">{thread.summary}</p>
      </Section>

      {/* recent pulse */}
      <Section title="Recent pulse">
        <div className="border-l-2 border-orchid/30 pl-4">
          <p className="text-sm text-zinc-600 italic">{thread.recent_pulse}</p>
        </div>
      </Section>

      {/* timeline */}
      {thread.events.length > 0 && (
        <Section title="Timeline">
          <div className="space-y-3">
            {thread.events.map(link => (
              <div key={link.id} className="flex gap-3">
                <div className="flex flex-col items-center w-5 flex-shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-orchid/50 mt-1.5 flex-shrink-0" />
                  <div className="w-px flex-1 bg-zinc-100 mt-1" />
                </div>
                <div className="pb-3 flex-1">
                  <p className="text-[10px] text-zinc-300 font-mono mb-0.5">{link.event.date}</p>
                  <p className="text-sm text-zinc-700">{link.event.canonical_text}</p>
                  {link.event.feeling && (
                    <p className="text-xs text-zinc-400 mt-0.5 italic">felt {link.event.feeling}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* patterns */}
      {thread.patterns.length > 0 && (
        <Section title="Patterns">
          <ul className="space-y-2">
            {thread.patterns.map(p => (
              <li key={p.id} className="text-sm text-zinc-600 flex gap-2">
                <span className="text-orchid mt-0.5 flex-shrink-0">·</span>
                <span>
                  {p.description}
                  <span className="ml-1.5 text-[10px] text-zinc-300 font-mono">
                    {Math.round(p.confidence * 100)}% · {p.support_count} events
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* related threads */}
      {thread.related_threads.length > 0 && (
        <Section title="Related threads">
          <div className="flex flex-wrap gap-2">
            {thread.related_threads.map(t => (
              <Link
                key={t.id}
                href={`/threads/${t.id}`}
                className="text-xs px-3 py-1.5 rounded-full border border-zinc-100 text-zinc-500 hover:border-orchid/30 hover:text-orchid transition-colors"
              >
                {t.title}
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* past decisions */}
      {thread.decision_sessions.length > 0 && (
        <Section title="Past decisions">
          <div className="space-y-4">
            {thread.decision_sessions.map(session => (
              <div key={session.id} className="border border-zinc-100 rounded-2xl p-4">
                <p className="text-[10px] text-zinc-300 font-mono mb-2">
                  {new Date(session.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
                <p className="text-xs text-zinc-400 mb-2">"{session.root_decision}"</p>
                <div className="flex items-start gap-2">
                  <span className="text-orchid text-xs flex-shrink-0 mt-0.5">→</span>
                  <p className="text-sm font-medium text-zinc-700">{session.actualized_decision}</p>
                </div>
                <p className="text-xs text-zinc-400 mt-2">
                  First step: <span className="text-zinc-600">{session.first_step}</span>
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  )
}
