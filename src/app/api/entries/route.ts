import type { Entry } from '@/lib/types'

const MOCK_ENTRIES: Entry[] = [
  {
    id: 'entry_10',
    date: '2026-04-17',
    raw_text: `Today was weird. Sanchitha reached out again and I wasn't sure how to feel. I didn't do much work which made me feel off. Played basketball for a bit and felt better. Still feel like my sleep is messing everything up.`,
    created_at: '2026-04-17T22:30:00Z',
  },
  {
    id: 'entry_9',
    date: '2026-04-16',
    raw_text: `Pretty solid day overall. Got through most of my to-do list which felt good. Had a long call with Rohan in the evening — talking to him always helps me reset. Sleep was bad again though, went to bed past 2am. Starting to notice a pattern where late nights tank the next morning.`,
    created_at: '2026-04-16T23:15:00Z',
  },
  {
    id: 'entry_8',
    date: '2026-04-15',
    raw_text: `Couldn't focus today. Sat at my desk for like three hours and produced basically nothing. I think I need to restructure my mornings. When I don't have a plan from the night before I just drift. Applied to one internship role in the evening which felt like progress at least.`,
    created_at: '2026-04-15T22:00:00Z',
  },
  {
    id: 'entry_7',
    date: '2026-04-14',
    raw_text: `Gym in the morning which always sets the day up right. Worked on the project for about 4 hours straight, got into a real flow. Family call in the evening was draining but fine. Went to bed at a decent hour for once.`,
    created_at: '2026-04-14T21:45:00Z',
  },
  {
    id: 'entry_6',
    date: '2026-04-12',
    raw_text: `Skipped yesterday, so catching up on two days. Thursday was nothing special — some work, some social media drift, didn't feel great about it. Today was better. Basketball in the afternoon and then did a solid 2 hours of focused work. The contrast between active and drift days is becoming really obvious.`,
    created_at: '2026-04-12T23:00:00Z',
  },
  {
    id: 'entry_5',
    date: '2026-04-10',
    raw_text: `Sanchitha texted. First time in a while. I replied but kept it short because I didn't want to go back into that spiral. We'll see if she follows up. Separately, got some good feedback on the internship application I submitted last week. Progress on the career front feels real for the first time in a while.`,
    created_at: '2026-04-10T22:00:00Z',
  },
  {
    id: 'entry_4',
    date: '2026-04-08',
    raw_text: `Rest day. Did some reading, walked around for a bit. Not every day has to be productive I think. Trying to internalize that without using it as an excuse. There's a difference between rest and avoidance and I'm still learning where that line is.`,
    created_at: '2026-04-08T20:30:00Z',
  },
  {
    id: 'entry_3',
    date: '2026-04-06',
    raw_text: `Bad night last night. Slept maybe 4 hours. Today was predictably rough — brain fog, no output, emotional about stuff that probably doesn't matter that much. Played basketball with Nithin in the evening and it genuinely turned the day around. Need to remember that when I'm in a low state, movement is medicine.`,
    created_at: '2026-04-06T22:45:00Z',
  },
  {
    id: 'entry_2',
    date: '2026-04-04',
    raw_text: `Thought about the Sanchitha thing a lot today without meaning to. Keep replaying the last time we talked. Not sure what I want from that situation but I know the current ambiguity isn't serving me. Applied to two more roles. Went to bed earlier than usual.`,
    created_at: '2026-04-04T21:30:00Z',
  },
  {
    id: 'entry_1',
    date: '2026-04-01',
    raw_text: `First entry. Decided to start doing this properly. I've tried journaling before but always dropped it. The goal this time is to actually use it to understand patterns — not just to vent. Let's see how long I keep it up. Today was fine. Nothing major.`,
    created_at: '2026-04-01T22:00:00Z',
  },
]

export async function GET() {
  return Response.json(MOCK_ENTRIES)
}
