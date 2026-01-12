import { getNextReviewDate } from './utils'

export interface MasteryData {
  masteryLevel: number
  confidence: number
  practiceCount: number
  lastPracticed: Date | null
  nextReview: Date | null
}

export interface Recommendation {
  nodeId: string
  type: 'review' | 'new' | 'challenge'
  priority: number
  reason: string
}

/**
 * Calculate new mastery level based on performance
 */
export function calculateNewMastery(
  currentMastery: number,
  score: number,
  difficulty: number
): number {
  // Score is 0-100, normalize to 0-1
  const normalizedScore = score / 100

  // Calculate the change in mastery
  // Good performance on hard questions = bigger boost
  // Poor performance on easy questions = bigger penalty
  const difficultyMultiplier = difficulty
  const performanceImpact = normalizedScore - 0.5 // -0.5 to 0.5

  let change: number
  if (performanceImpact > 0) {
    // Positive performance: harder questions give more boost
    change = performanceImpact * (0.5 + difficultyMultiplier * 0.5)
  } else {
    // Negative performance: easier questions give more penalty
    change = performanceImpact * (1 - difficultyMultiplier * 0.5)
  }

  // Apply a learning rate to prevent drastic changes
  const learningRate = 0.2
  const newMastery = currentMastery + change * learningRate

  // Clamp between 0 and 1
  return Math.max(0, Math.min(1, newMastery))
}

/**
 * Calculate confidence based on consistency of performance
 */
export function calculateConfidence(
  scores: number[],
  practiceCount: number
): number {
  if (scores.length < 2) {
    // Not enough data, base confidence on practice count
    return Math.min(0.5, practiceCount * 0.1)
  }

  // Calculate variance in scores
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length
  const variance =
    scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) /
    scores.length

  // Lower variance = higher confidence
  // Max variance is about 2500 (difference between 0 and 100 squared / 4)
  const normalizedVariance = Math.min(variance / 2500, 1)
  const confidenceFromConsistency = 1 - normalizedVariance

  // Also factor in practice count
  const confidenceFromPractice = Math.min(practiceCount / 10, 1)

  // Weighted average
  return confidenceFromConsistency * 0.7 + confidenceFromPractice * 0.3
}

/**
 * Calculate mastery decay based on time since last practice
 */
export function calculateDecay(
  lastPracticed: Date,
  masteryLevel: number
): number {
  const now = new Date()
  const daysSinceLastPractice = Math.floor(
    (now.getTime() - lastPracticed.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (daysSinceLastPractice <= 1) return 0

  // Higher mastery decays slower
  const decayRate = 0.1 * (1 - masteryLevel * 0.5)
  const decay = decayRate * Math.log(daysSinceLastPractice)

  return Math.min(decay, masteryLevel * 0.3) // Cap decay at 30% of current mastery
}

/**
 * Get adaptive recommendations for what to study next
 */
export function getRecommendations(
  nodes: Array<{
    id: string
    difficulty: number
    completed: boolean
    mastery: MasteryData | null
    prerequisites: string[]
  }>,
  maxRecommendations: number = 5
): Recommendation[] {
  const recommendations: Recommendation[] = []
  const now = new Date()

  // Create a set of completed node IDs for quick lookup
  const completedNodes = new Set(
    nodes.filter((n) => n.completed).map((n) => n.id)
  )

  for (const node of nodes) {
    // Check if prerequisites are met
    const prerequisitesMet = node.prerequisites.every((prereq) =>
      completedNodes.has(prereq)
    )

    if (!prerequisitesMet && !node.completed) {
      continue // Skip nodes where prerequisites aren't met
    }

    if (node.mastery) {
      // Check if needs review (past due)
      if (node.mastery.nextReview && node.mastery.nextReview < now) {
        const daysPastDue = Math.floor(
          (now.getTime() - node.mastery.nextReview.getTime()) /
            (1000 * 60 * 60 * 24)
        )

        recommendations.push({
          nodeId: node.id,
          type: 'review',
          priority: 10 + daysPastDue, // Higher priority for more overdue
          reason: `Due for review (${daysPastDue} days overdue)`,
        })
      }

      // Check if needs strengthening (low mastery)
      if (node.mastery.masteryLevel < 0.5 && node.completed) {
        recommendations.push({
          nodeId: node.id,
          type: 'review',
          priority: 8 - node.mastery.masteryLevel * 8,
          reason: 'Needs more practice to strengthen understanding',
        })
      }

      // Check if ready for a challenge (high mastery, high confidence)
      if (
        node.mastery.masteryLevel > 0.8 &&
        node.mastery.confidence > 0.7 &&
        node.difficulty < 0.8
      ) {
        recommendations.push({
          nodeId: node.id,
          type: 'challenge',
          priority: 3,
          reason: 'Ready for advanced challenges',
        })
      }
    } else if (!node.completed && prerequisitesMet) {
      // New content that's ready to learn
      recommendations.push({
        nodeId: node.id,
        type: 'new',
        priority: 5 + (1 - node.difficulty) * 3, // Prefer easier new content
        reason: 'New concept to learn',
      })
    }
  }

  // Sort by priority (higher = more important)
  recommendations.sort((a, b) => b.priority - a.priority)

  return recommendations.slice(0, maxRecommendations)
}

/**
 * Calculate Zone of Proximal Development (ZPD) difficulty range
 */
export function calculateZPD(masteryLevel: number): {
  min: number
  max: number
} {
  // ZPD is typically slightly above current level
  const center = masteryLevel + 0.15
  const range = 0.2

  return {
    min: Math.max(0, center - range),
    max: Math.min(1, center + range),
  }
}

/**
 * Select optimal practice items based on spaced repetition
 */
export function selectPracticeItems<T extends { id: string; mastery: MasteryData | null }>(
  items: T[],
  count: number
): T[] {
  const now = new Date()

  // Score each item based on urgency
  const scoredItems = items.map((item) => {
    let score = 0

    if (item.mastery) {
      // Items past due get high priority
      if (item.mastery.nextReview && item.mastery.nextReview < now) {
        const daysPastDue = Math.floor(
          (now.getTime() - item.mastery.nextReview.getTime()) /
            (1000 * 60 * 60 * 24)
        )
        score += 10 + daysPastDue
      }

      // Lower mastery = higher priority
      score += (1 - item.mastery.masteryLevel) * 5

      // Lower confidence = higher priority
      score += (1 - item.mastery.confidence) * 3
    } else {
      // New items get moderate priority
      score = 5
    }

    return { item, score }
  })

  // Sort by score and take top items
  scoredItems.sort((a, b) => b.score - a.score)
  return scoredItems.slice(0, count).map((s) => s.item)
}

/**
 * Update mastery after a practice session
 */
export function updateMasteryAfterPractice(
  currentMastery: MasteryData,
  scores: number[],
  difficulty: number
): MasteryData {
  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length

  const newMasteryLevel = calculateNewMastery(
    currentMastery.masteryLevel,
    avgScore,
    difficulty
  )

  const allScores = [...(currentMastery.practiceCount > 0 ? [avgScore] : []), avgScore]
  const newConfidence = calculateConfidence(allScores, currentMastery.practiceCount + 1)

  const now = new Date()
  const nextReview = getNextReviewDate(
    now,
    newMasteryLevel,
    currentMastery.practiceCount + 1
  )

  return {
    masteryLevel: newMasteryLevel,
    confidence: newConfidence,
    practiceCount: currentMastery.practiceCount + 1,
    lastPracticed: now,
    nextReview,
  }
}
