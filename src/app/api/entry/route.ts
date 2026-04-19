import { NextRequest } from 'next/server'
import { MOCK_RECAP } from '@/lib/mock-data'

export async function POST(req: NextRequest) {
  const body = await req.json()
  if (!body.raw_text?.trim()) {
    return Response.json({ error: 'Entry text is required' }, { status: 400 })
  }

  // simulate pipeline delay with streaming
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const steps = [
        { type: 'status', message: 'Structuring your entry...' },
        { type: 'status', message: 'Matching events to threads...' },
        { type: 'status', message: 'Computing signals...' },
        { type: 'status', message: 'Generating recap...' },
        { type: 'recap', data: MOCK_RECAP },
      ]

      for (const step of steps) {
        await new Promise(r => setTimeout(r, 800))
        controller.enqueue(encoder.encode(JSON.stringify(step) + '\n'))
      }
      controller.close()
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
  })
}
