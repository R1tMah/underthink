import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const sessionId = `session_${Date.now()}`
  return Response.json({
    id: sessionId,
    step: { step: 'breathe' },
    thread_ids: body.thread_ids ?? [],
  })
}
