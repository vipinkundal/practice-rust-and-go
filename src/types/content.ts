export type TrackId = 'rust' | 'go' | 'backend' | 'compare'
export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export interface CurriculumSection {
  id: string
  track: TrackId
  title: string
  beginner: number
  intermediate: number
  advanced: number
  total: number
}

export interface QuestionOption {
  id: string
  label: string
  correct: boolean
  feedback: string
}

export interface Question {
  id: string
  track: TrackId
  sectionId: string
  difficulty: Difficulty
  kind: 'mcq'
  prompt: string
  explanation: string
  options: QuestionOption[]
}

export interface CodingExercise {
  id: string
  track: 'rust' | 'go'
  title: string
  instructions: string
  starter: string
  expectedOutput: string
  tests: string[]
}

export interface ProgressSummary {
  answered: number
  correct: number
  byTrack: Record<TrackId, number>
  bySection: Record<string, TopicProgress>
}

export interface TopicProgress {
  available: number
  answered: number
  correct: number
}
