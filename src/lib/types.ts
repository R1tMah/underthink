export type Trajectory = 'rising' | 'stable' | 'strained' | 'recovering' | 'volatile' | 'uncertain'
export type ThreadType = 'domain' | 'person'
export type Sentiment = 'positive' | 'negative' | 'mixed' | 'neutral'
export type SessionStatus = 'in_progress' | 'complete'
export type PatternStatus = 'candidate' | 'promoted' | 'archived'
export type SignalType = 'inactivity' | 'rolling_sentiment' | 'volatility' | 'recurrence' | 'spiral_frequency'

export interface Thread {
  id: string
  title: string
  type: ThreadType
  summary: string
  recent_pulse: string
  trajectory: Trajectory
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  entry_id: string
  date: string
  canonical_text: string
  source_span: string
  facts: string
  feeling: string
  interpretation: string
  uncertainty: string
  category: string
  entity: string | null
  importance: number
  sentiment: Sentiment
  spiral_flag: boolean
  confidence: number
}

export interface Entry {
  id: string
  date: string
  raw_text: string
  created_at: string
}

export interface ThreadEvent {
  id: string
  thread_id: string
  event_id: string
  event: Event
  match_score: number
  confidence: number
  created_at: string
}

export interface DerivedSignal {
  id: string
  thread_id: string
  signal_type: SignalType
  window: string
  value: number
  confidence: number
  created_at: string
}

export interface PatternCandidate {
  id: string
  description: string
  confidence: number
  support_count: number
  last_supported_at: string
  status: PatternStatus
  created_at: string
}

export interface DecisionSession {
  id: string
  triggered_by: 'auto' | 'manual'
  entry_id: string | null
  thread_ids: string[]
  root_decision: string
  fear: string
  fear_cost: string
  intuition_answer: string
  actualized_decision: string
  first_step: string
  status: 'complete'
  created_at: string
  completed_at: string
}

export interface ThreadDetail extends Thread {
  events: ThreadEvent[]
  patterns: PatternCandidate[]
  signals: DerivedSignal[]
  related_threads: Thread[]
  decision_sessions: DecisionSession[]
}

export interface Recap {
  entry_id: string
  events_count: number
  threads_updated: string[]
  dominant_tone: string
  patterns: string[]
  uncertainty_note: string | null
  spiral_detected: boolean
  spiral_thread_id: string | null
  spiral_thread_title: string | null
}

export interface TrustStep {
  step: 'breathe' | 'root_decision' | 'fear' | 'intuition' | 'action'
  thread_context?: string
}

export interface TrustSession {
  id: string
  step: TrustStep
  thread_ids: string[]
}
