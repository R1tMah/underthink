import { NextRequest } from 'next/server'

const MOCK_RESPONSES: Record<string, string> = {
  default: `Based on your recent entries, here's what stands out:

**Sleep** is your most consistent destabilizer. Every low-output day in the past 3 weeks follows a night with no sleep logged. This is not a coincidence — it's a pattern with 81% confidence across 7 supporting events.

**Basketball** is your clearest stabilizer. You've logged it on 6 of your 8 lowest-mood days, and every time it's followed by same-day recovery. This is worth protecting.

**Sanchitha** thread has a spiral frequency of 3 in the past 30 days. Each contact cycle follows the same arc: confusion → brief clarity → avoidance → confusion again. Your most recent TRUST session broke that pattern with a direct decision.

**Discipline** is strained. No structured morning this week. Output follows morning structure closely in your data.

Uncertainty note: The Sanchitha thread still has unresolved signal — your decision was made but no outcome event has been logged yet.`,
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const query = body.query?.toLowerCase() ?? ''

  let response = MOCK_RESPONSES.default
  if (query.includes('sanchitha')) {
    response = `Your Sanchitha thread spans 11 weeks. The pattern is clear: every time she reaches out, you enter a multi-day confusion window. The uncertainty field has pointed in two directions consistently — "she might still care" vs "could just be familiarity." Your TRUST session on April 17 is the first time you made a direct decision rather than waiting it out. No outcome event logged yet.`
  } else if (query.includes('sleep')) {
    response = `Sleep is your highest-confidence destabilizer (81%). In the past 30 days, 7 of your low-output days were preceded by a night with no sleep log. The 4-day inactivity signal is currently active — you haven't logged a sleep event since April 13. Your Mental State thread volatility correlates directly with sleep irregularity.`
  } else if (query.includes('pattern')) {
    response = `Two patterns are promoted (high confidence):\n\n1. Poor sleep precedes low-output days and elevated emotional reactivity — 81% confidence, 7 supporting events.\n\n2. Basketball functions as a mood reset — 76% confidence, 6 supporting events. Logged on 6 of 8 low-mood days, always followed by same-day improvement.\n\nOne candidate pattern: avoidant decisions on the Sanchitha thread correlate with multi-day confusion spirals — 68% confidence, 3 events.`
  }

  await new Promise(r => setTimeout(r, 1200))
  return Response.json({ response })
}
