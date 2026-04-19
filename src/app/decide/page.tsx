'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

type Step = 'breathe' | 'root_decision' | 'fear' | 'intuition' | 'action' | 'complete'
type BreathPhase = 'idle' | 'inhale' | 'exhale' | 'done'

const STEP_LABELS: Record<Step, string> = {
  breathe: 'T',
  root_decision: 'R',
  fear: 'U',
  intuition: 'S',
  action: 'T',
  complete: '·',
}


interface SessionData {
  root_decision?: string
  fear?: string
  fear_cost?: string
  intuition_answer?: string
  actualized_decision?: string
  first_step?: string
}

function BreathTimer({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<BreathPhase>('idle')
  const [breathCount, setBreathCount] = useState(0)
  const [started, setStarted] = useState(false)

  const runCycle = useCallback((n: number) => {
    setPhase('inhale')
    const t1 = setTimeout(() => {
      setPhase('exhale')
      const t2 = setTimeout(() => {
        if (n >= 2) {
          setPhase('done')
        } else {
          setBreathCount(n + 1)
          runCycle(n + 1)
        }
      }, 6000)
      return () => clearTimeout(t2)
    }, 3000)
    return () => clearTimeout(t1)
  }, [])

  function start() {
    setStarted(true)
    runCycle(0)
  }

  const circleClass = phase === 'inhale'
    ? 'animate-breathe-grow'
    : phase === 'exhale'
    ? 'animate-breathe-shrink'
    : ''

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="text-center">
        <h2 className="text-2xl font-light tracking-wide text-black mb-2">Take three deep breaths</h2>
        <p className="text-sm text-zinc-400">Inhale 3 seconds. Exhale 6 seconds.</p>
      </div>

      <div className="relative flex items-center justify-center w-48 h-48">
        {/* outer ring */}
        <div className="absolute inset-0 rounded-full border border-zinc-100 pointer-events-none" />
        {/* breathing circle */}
        <div
          className={`w-28 h-28 rounded-full border border-zinc-200 bg-zinc-50 flex items-center justify-center ${circleClass}`}
          style={{ transformOrigin: 'center' }}
        >
          {started && phase !== 'done' && (
            <span className="text-xs text-zinc-400 font-light tracking-widest uppercase">
              {phase === 'inhale' ? 'inhale' : 'exhale'}
            </span>
          )}
          {!started && (
            <button
              onClick={start}
              className="text-xs text-zinc-400 hover:text-black transition-colors font-light tracking-widest uppercase"
            >
              begin
            </button>
          )}
          {phase === 'done' && (
            <span className="text-xs text-zinc-400 font-light">·</span>
          )}
        </div>
      </div>

      {started && phase !== 'done' && (
        <p className="text-xs text-zinc-300 font-mono">breath {breathCount + 1} of 3</p>
      )}

      {phase === 'done' && (
        <Button
          onClick={onComplete}
          className="bg-black hover:bg-zinc-800 text-white rounded-full px-8 py-2.5 text-sm font-light tracking-wide animate-fade-up"
        >
          I'm ready
        </Button>
      )}
    </div>
  )
}

function StepIndicator({ currentStep }: { currentStep: Step }) {
  const steps: Step[] = ['breathe', 'root_decision', 'fear', 'intuition', 'action']
  return (
    <div className="flex items-center gap-3 justify-center">
      {steps.map((s, i) => {
        const isActive = s === currentStep
        const isPast = steps.indexOf(currentStep) > i
        return (
          <span
            key={s}
            className={`text-xs font-mono tracking-widest transition-all ${
              isActive ? 'text-black font-bold' : isPast ? 'text-zinc-300' : 'text-zinc-200'
            }`}
          >
            {STEP_LABELS[s]}
          </span>
        )
      })}
    </div>
  )
}

function DecideContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const threadId = searchParams.get('thread')

  const [step, setStep] = useState<Step>('breathe')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [threadContext, setThreadContext] = useState<string | null>(null)
  const [sessionData, setSessionData] = useState<SessionData>({})
  const [fieldA, setFieldA] = useState('')
  const [fieldB, setFieldB] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmExit, setConfirmExit] = useState(false)

  useEffect(() => {
    fetch('/api/trust', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ thread_ids: threadId ? [threadId] : [], triggered_by: 'manual' }),
    })
      .then(r => r.json())
      .then(data => setSessionId(data.id))
  }, [threadId])

  async function advanceStep(currentStep: Step, data: Partial<SessionData>) {
    setSubmitting(true)
    const updated = { ...sessionData, ...data }
    setSessionData(updated)

    if (!sessionId) return

    const res = await fetch(`/api/trust/${sessionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_step: currentStep,
        thread_ids: threadId ? [threadId] : [],
        ...data,
      }),
    })
    const json = await res.json()

    if (json.status === 'complete') {
      setStep('complete')
    } else {
      if (json.step?.thread_context) setThreadContext(json.step.thread_context)
      setStep(json.step?.step ?? 'complete')
    }
    setFieldA('')
    setFieldB('')
    setSubmitting(false)
  }

  if (step === 'complete') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-8 text-center animate-fade-up">
        <div className="max-w-sm w-full space-y-10">
          <div>
            <p className="text-[10px] font-mono tracking-widest text-zinc-300 uppercase mb-6">Your decision</p>
            <p className="text-3xl font-light text-black leading-snug">
              {sessionData.actualized_decision}
            </p>
          </div>
          {sessionData.first_step && (
            <div>
              <p className="text-[10px] font-mono tracking-widest text-zinc-300 uppercase mb-2">First step</p>
              <p className="text-sm text-zinc-500">{sessionData.first_step}</p>
            </div>
          )}
          <button
            onClick={() => router.push('/')}
            className="text-xs text-zinc-300 hover:text-black transition-colors"
          >
            ← back to today
          </button>
        </div>
      </div>
    )
  }

  const inProgress = step !== 'breathe'

  function handleExit() {
    if (inProgress && !confirmExit) {
      setConfirmExit(true)
      return
    }
    router.push('/')
  }

  return (
    <div className="flex flex-col min-h-screen px-6 pt-10 pb-8 max-w-lg mx-auto">
      {/* header */}
      <div className="flex items-center justify-between mb-12">
        <div className="flex flex-col items-start gap-1">
          <button
            onClick={handleExit}
            className="text-sm text-zinc-300 hover:text-black transition-colors tracking-wide"
          >
            {confirmExit ? 'Leave session?' : '← exit'}
          </button>
          {confirmExit && (
            <div className="flex items-center gap-3 animate-fade-up">
              <button
                onClick={() => router.push('/')}
                className="text-xs text-black underline underline-offset-2"
              >
                yes, leave
              </button>
              <button
                onClick={() => setConfirmExit(false)}
                className="text-xs text-zinc-300 hover:text-zinc-500 transition-colors"
              >
                keep going
              </button>
            </div>
          )}
        </div>
        {step !== 'breathe' && <StepIndicator currentStep={step} />}
        <div className="w-16" />
      </div>

      {/* step content */}
      <div className="flex-1 flex flex-col justify-center">

        {step === 'breathe' && (
          <BreathTimer onComplete={() => advanceStep('breathe', {})} />
        )}

        {step === 'root_decision' && (
          <div className="space-y-8 animate-fade-up">
            <div>
              <h2 className="text-2xl font-light text-black mb-2">Reveal the root decision</h2>
              <p className="text-sm text-zinc-400">State it in one clear sentence. No outcomes, no emotions — just the decision at hand.</p>
            </div>
            <Textarea
              value={fieldA}
              onChange={e => setFieldA(e.target.value)}
              placeholder="I need to decide whether to..."
              className="resize-none border-0 border-b border-zinc-200 rounded-none bg-transparent text-base text-black placeholder:text-zinc-200 focus-visible:ring-0 focus-visible:border-black/30 px-0 py-2 min-h-[80px] transition-colors font-light"
              autoFocus
            />
            <Button
              onClick={() => advanceStep('root_decision', { root_decision: fieldA })}
              disabled={!fieldA.trim() || submitting}
              className="bg-black hover:bg-zinc-800 text-white rounded-full px-8 py-2.5 text-sm font-light disabled:opacity-20 transition-all"
            >
              Continue →
            </Button>
          </div>
        )}

        {step === 'fear' && (
          <div className="space-y-8 animate-fade-up">
            <div>
              <h2 className="text-2xl font-light text-black mb-2">Uncover the fear</h2>
              <p className="text-sm text-zinc-400">What are you afraid might happen? What is this fear costing you?</p>
            </div>
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest mb-2">The fear</p>
                <Textarea
                  value={fieldA}
                  onChange={e => setFieldA(e.target.value)}
                  placeholder="I'm afraid that..."
                  className="resize-none border-0 border-b border-zinc-200 rounded-none bg-transparent text-sm text-black placeholder:text-zinc-200 focus-visible:ring-0 focus-visible:border-black/30 px-0 py-2 min-h-[60px] transition-colors font-light"
                  autoFocus
                />
              </div>
              <div>
                <p className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest mb-2">The cost</p>
                <Textarea
                  value={fieldB}
                  onChange={e => setFieldB(e.target.value)}
                  placeholder="This fear is costing me..."
                  className="resize-none border-0 border-b border-zinc-200 rounded-none bg-transparent text-sm text-black placeholder:text-zinc-200 focus-visible:ring-0 focus-visible:border-black/30 px-0 py-2 min-h-[60px] transition-colors font-light"
                />
              </div>
            </div>
            <Button
              onClick={() => advanceStep('fear', { fear: fieldA, fear_cost: fieldB })}
              disabled={!fieldA.trim() || !fieldB.trim() || submitting}
              className="bg-black hover:bg-zinc-800 text-white rounded-full px-8 py-2.5 text-sm font-light disabled:opacity-20 transition-all"
            >
              Continue →
            </Button>
          </div>
        )}

        {step === 'intuition' && (
          <div className="animate-fade-up">
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-light text-black mb-2">Shift to intuition</h2>
                <p className="text-sm text-zinc-400">Release attachment to outcomes. Which choice brings the most long-term peace?</p>
              </div>

              {threadContext && (
                <div className="border border-zinc-100 rounded-xl p-4 bg-zinc-50/50">
                  <p className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest mb-2">From your threads</p>
                  <p className="text-xs text-zinc-400 leading-relaxed">{threadContext}</p>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest mb-2">Your intuition says</p>
                  <Textarea
                    value={fieldA}
                    onChange={e => setFieldA(e.target.value)}
                    placeholder="My gut is telling me..."
                    className="resize-none border-0 border-b border-zinc-200 rounded-none bg-transparent text-sm text-black placeholder:text-zinc-200 focus-visible:ring-0 focus-visible:border-black/30 px-0 py-2 min-h-[60px] transition-colors font-light"
                    autoFocus
                  />
                </div>
                <div>
                  <p className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest mb-2">The actualized decision</p>
                  <Textarea
                    value={fieldB}
                    onChange={e => setFieldB(e.target.value)}
                    placeholder="I am..."
                    className="resize-none border-0 border-b border-zinc-200 rounded-none bg-transparent text-base text-black placeholder:text-zinc-200 focus-visible:ring-0 focus-visible:border-black/30 px-0 py-2 min-h-[60px] transition-colors font-light"
                  />
                </div>
              </div>

              <Button
                onClick={() => advanceStep('intuition', { intuition_answer: fieldA, actualized_decision: fieldB })}
                disabled={!fieldA.trim() || !fieldB.trim() || submitting}
                className="bg-black hover:bg-zinc-800 text-white rounded-full px-8 py-2.5 text-sm font-light disabled:opacity-20 transition-all"
              >
                Continue →
              </Button>
            </div>
          </div>
        )}

        {step === 'action' && (
          <div className="space-y-8 animate-fade-up">
            <div>
              <h2 className="text-2xl font-light text-black mb-2">Take the smallest step</h2>
              <p className="text-sm text-zinc-400">What is the one small action that makes this decision real?</p>
            </div>
            <Textarea
              value={fieldA}
              onChange={e => setFieldA(e.target.value)}
              placeholder="The first thing I'm doing is..."
              className="resize-none border-0 border-b border-zinc-200 rounded-none bg-transparent text-base text-black placeholder:text-zinc-200 focus-visible:ring-0 focus-visible:border-black/30 px-0 py-2 min-h-[80px] transition-colors font-light"
              autoFocus
            />
            <Button
              onClick={() => advanceStep('action', { first_step: fieldA })}
              disabled={!fieldA.trim() || submitting}
              className="bg-black hover:bg-zinc-800 text-white rounded-full px-8 py-2.5 text-sm font-light disabled:opacity-20 transition-all"
            >
              Done
            </Button>
          </div>
        )}

      </div>
    </div>
  )
}

export default function DecidePage() {
  return (
    <Suspense>
      <DecideContent />
    </Suspense>
  )
}
