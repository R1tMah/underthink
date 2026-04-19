import { MOCK_THREADS } from '@/lib/mock-data'

export async function GET() {
  const sorted = [...MOCK_THREADS].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  )
  return Response.json(sorted)
}
