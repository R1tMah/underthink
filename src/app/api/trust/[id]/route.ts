import { NextRequest } from 'next/server'

const STEP_ORDER = ['breathe', 'root_decision', 'fear', 'intuition', 'action'] as const
type Step = typeof STEP_ORDER[number]

const NEXT_STEP: Record<Step, Step | 'complete'> = {
  breathe: 'root_decision',
  root_decision: 'fear',
  fear: 'intuition',
  intuition: 'action',
  action: 'complete',
}

const THREAD_CONTEXT: Record<string, string> = {
  thread_sanchitha: `Your Sanchitha thread shows 11 weeks of intermittent contact. Every time she reaches out, you log confusion — "she might still care" vs "could just be familiarity." You've avoided a direct move 3 times. Each avoidance extended the uncertainty window by 1-2 weeks. Your Identity thread notes that when you act aligned with your values, you log relief. When you avoid, you log confusion.`,
}

export async function PATCH(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  await props.params
  const body = await req.json()
  const currentStep = body.current_step as Step
  const threadIds: string[] = body.thread_ids ?? []
  const nextStep = NEXT_STEP[currentStep]

  if (nextStep === 'complete') {
    return Response.json({ status: 'complete' })
  }

  const context = nextStep === 'intuition'
    ? threadIds.map(id => THREAD_CONTEXT[id]).filter(Boolean).join('\n\n') || undefined
    : undefined

  return Response.json({
    step: { step: nextStep, thread_context: context },
  })
}

export async function GET(_req: Request, props: { params: Promise<{ id: string }> }) {
  await props.params
  return Response.json({ status: 'complete' })
}
