import { MOCK_THREAD_DETAIL, MOCK_THREADS } from '@/lib/mock-data'

export async function GET(_req: Request, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params
  const detail = MOCK_THREAD_DETAIL[id]
  if (detail) return Response.json(detail)

  const thread = MOCK_THREADS.find(t => t.id === id)
  if (!thread) return Response.json({ error: 'Thread not found' }, { status: 404 })

  return Response.json({ ...thread, events: [], patterns: [], signals: [], related_threads: [], decision_sessions: [] })
}
