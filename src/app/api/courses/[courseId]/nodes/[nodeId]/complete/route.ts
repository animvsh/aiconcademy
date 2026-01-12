import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getNextReviewDate } from '@/lib/utils'

export async function POST(
  request: Request,
  { params }: { params: { courseId: string; nodeId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { score = 100, timeSpent = 0 } = body

    // Verify node belongs to user's course
    const node = await prisma.skillNode.findFirst({
      where: {
        id: params.nodeId,
        courseId: params.courseId,
        course: {
          userId: session.user.id,
        },
      },
    })

    if (!node) {
      return NextResponse.json({ error: 'Node not found' }, { status: 404 })
    }

    // Update or create progress
    const existingProgress = await prisma.progress.findUnique({
      where: {
        userId_nodeId: {
          userId: session.user.id,
          nodeId: params.nodeId,
        },
      },
    })

    const progress = await prisma.progress.upsert({
      where: {
        userId_nodeId: {
          userId: session.user.id,
          nodeId: params.nodeId,
        },
      },
      create: {
        userId: session.user.id,
        nodeId: params.nodeId,
        completed: true,
        score,
        attempts: 1,
        timeSpent,
        lastAttempt: new Date(),
      },
      update: {
        completed: true,
        score: Math.max(existingProgress?.score || 0, score), // Keep best score
        attempts: { increment: 1 },
        timeSpent: { increment: timeSpent },
        lastAttempt: new Date(),
      },
    })

    // Update skill mastery
    const masteryLevel = score / 100
    const practiceCount = progress.attempts

    await prisma.skillMastery.upsert({
      where: {
        userId_conceptId: {
          userId: session.user.id,
          conceptId: params.nodeId,
        },
      },
      create: {
        userId: session.user.id,
        conceptId: params.nodeId,
        masteryLevel,
        confidence: Math.min(0.5 + practiceCount * 0.1, 1),
        practiceCount: 1,
        lastPracticed: new Date(),
        nextReview: getNextReviewDate(new Date(), masteryLevel, 1),
      },
      update: {
        masteryLevel,
        confidence: Math.min(0.5 + practiceCount * 0.1, 1),
        practiceCount: { increment: 1 },
        lastPracticed: new Date(),
        nextReview: getNextReviewDate(new Date(), masteryLevel, practiceCount),
      },
    })

    // Calculate XP earned
    const baseXP = 50
    const difficultyBonus = Math.round(node.difficulty * 30)
    const scoreBonus = Math.round((score / 100) * 20)
    const xpEarned = baseXP + difficultyBonus + scoreBonus

    // Update user stats
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { lastActiveAt: true, currentStreak: true, longestStreak: true },
    })

    if (user) {
      const lastActive = new Date(user.lastActiveAt)
      const lastActiveDay = new Date(
        lastActive.getFullYear(),
        lastActive.getMonth(),
        lastActive.getDate()
      )
      const daysDiff = Math.floor(
        (today.getTime() - lastActiveDay.getTime()) / (1000 * 60 * 60 * 24)
      )

      let newStreak = user.currentStreak
      if (daysDiff === 1) {
        // Consecutive day
        newStreak += 1
      } else if (daysDiff > 1) {
        // Streak broken
        newStreak = 1
      }
      // If daysDiff === 0, same day, keep streak

      await prisma.user.update({
        where: { id: session.user.id },
        data: {
          xp: { increment: xpEarned },
          currentStreak: newStreak,
          longestStreak: Math.max(user.longestStreak, newStreak),
          lastActiveAt: now,
        },
      })
    }

    return NextResponse.json({
      success: true,
      xpEarned,
      progress: {
        completed: progress.completed,
        score: progress.score,
        attempts: progress.attempts,
      },
    })
  } catch (error) {
    console.error('Complete node error:', error)
    return NextResponse.json(
      { error: 'Failed to complete lesson' },
      { status: 500 }
    )
  }
}
