import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatRelativeTime(date: Date | string): string {
  const now = new Date()
  const then = new Date(date)
  const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000)

  if (diffInSeconds < 60) return 'just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
  return formatDate(date)
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function calculateMasteryLevel(mastery: number): string {
  if (mastery < 0.2) return 'Novice'
  if (mastery < 0.4) return 'Beginner'
  if (mastery < 0.6) return 'Intermediate'
  if (mastery < 0.8) return 'Proficient'
  return 'Expert'
}

export function getMasteryColor(mastery: number): string {
  if (mastery < 0.2) return 'text-red-500'
  if (mastery < 0.4) return 'text-orange-500'
  if (mastery < 0.6) return 'text-yellow-500'
  if (mastery < 0.8) return 'text-blue-500'
  return 'text-green-500'
}

export function getNodeStatusColor(completed: boolean, mastery: number): string {
  if (!completed) return 'bg-muted border-muted-foreground/20'
  if (mastery < 0.5) return 'bg-orange-100 dark:bg-orange-900/30 border-orange-500'
  if (mastery < 0.8) return 'bg-blue-100 dark:bg-blue-900/30 border-blue-500'
  return 'bg-green-100 dark:bg-green-900/30 border-green-500'
}

export function calculateXP(
  score: number,
  difficulty: number,
  streakBonus: number = 0
): number {
  const baseXP = 10
  const scoreMultiplier = score / 100
  const difficultyMultiplier = 1 + difficulty
  const streakMultiplier = 1 + streakBonus * 0.1

  return Math.round(baseXP * scoreMultiplier * difficultyMultiplier * streakMultiplier)
}

export function getNextReviewDate(
  lastPracticed: Date,
  masteryLevel: number,
  practiceCount: number
): Date {
  // Spaced repetition intervals based on mastery and practice count
  const baseIntervals = [1, 3, 7, 14, 30, 60, 120] // days
  const intervalIndex = Math.min(practiceCount, baseIntervals.length - 1)
  const baseInterval = baseIntervals[intervalIndex]

  // Adjust based on mastery level
  const masteryMultiplier = 0.5 + masteryLevel * 1.5
  const interval = Math.round(baseInterval * masteryMultiplier)

  const nextDate = new Date(lastPracticed)
  nextDate.setDate(nextDate.getDate() + interval)

  return nextDate
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}
