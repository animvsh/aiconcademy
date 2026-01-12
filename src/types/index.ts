import { type DefaultSession } from 'next-auth'

// Extend NextAuth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
    } & DefaultSession['user']
  }
}

// Node types for skill graph
export type NodeType = 'LESSON' | 'QUIZ' | 'EXERCISE' | 'FLASHCARD' | 'PROJECT' | 'MILESTONE'

// Course related types
export interface Course {
  id: string
  title: string
  description: string | null
  sourceText: string | null
  createdAt: Date
  updatedAt: Date
  userId: string
  isPublic: boolean
  nodes?: SkillNode[]
}

export interface SkillNode {
  id: string
  courseId: string
  title: string
  description: string | null
  content: NodeContent
  nodeType: NodeType
  difficulty: number
  position: NodePosition
  prerequisites: SkillNode[]
  dependents: SkillNode[]
  progress?: Progress
}

export interface NodePosition {
  x: number
  y: number
}

export interface NodeContent {
  // For lessons
  markdown?: string
  keyTakeaways?: string[]
  examples?: string[]

  // For quizzes
  questions?: QuizQuestion[]

  // For flashcards
  flashcards?: Flashcard[]

  // For exercises
  instructions?: string
  starterCode?: string
  solution?: string
}

export interface QuizQuestion {
  id: string
  question: string
  type: 'multiple_choice' | 'fill_blank' | 'true_false'
  options?: string[]
  correct: number | string | boolean
  explanation: string
}

export interface Flashcard {
  id: string
  front: string
  back: string
}

export interface Progress {
  id: string
  userId: string
  nodeId: string
  completed: boolean
  score: number | null
  attempts: number
  lastAttempt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface SkillMastery {
  id: string
  userId: string
  conceptId: string
  masteryLevel: number
  confidence: number
  practiceCount: number
  lastPracticed: Date | null
  nextReview: Date | null
}

export interface UserSettings {
  id: string
  userId: string
  dailyGoal: number
  theme: 'light' | 'dark' | 'system'
  notifications: boolean
  soundEffects: boolean
}

// User stats for dashboard
export interface UserStats {
  totalCourses: number
  completedLessons: number
  totalXP: number
  currentStreak: number
  longestStreak: number
  weeklyProgress: DayProgress[]
  masteryDistribution: MasteryBucket[]
}

export interface DayProgress {
  date: string
  lessonsCompleted: number
  xpEarned: number
}

export interface MasteryBucket {
  level: string
  count: number
}

// Recommendation types
export interface Recommendation {
  node: SkillNode
  type: 'review' | 'new' | 'challenge'
  reason: string
  priority: number
}

// Course creation types
export interface CourseCreationInput {
  inputType: 'text' | 'topic' | 'url' | 'file'
  content: string
  settings: CourseSettings
}

export interface CourseSettings {
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  length: 'short' | 'medium' | 'long'
  style: 'academic' | 'practical' | 'interactive'
}

// Generation progress types
export interface GenerationProgress {
  stage: 'extracting' | 'structuring' | 'generating_content' | 'generating_quizzes' | 'finalizing'
  progress: number
  message: string
  currentNode?: string
}

// Practice session types
export interface PracticeSession {
  id: string
  nodeIds: string[]
  type: 'flashcard' | 'quiz' | 'mixed'
  startedAt: Date
  completedAt: Date | null
  results: PracticeResult[]
}

export interface PracticeResult {
  nodeId: string
  questionId: string
  correct: boolean
  timeSpent: number
  answer: string | number | boolean
}

// Achievement types
export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlockedAt: Date | null
  progress?: number
  target?: number
}
