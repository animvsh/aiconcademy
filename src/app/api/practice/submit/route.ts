import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getNextReviewDate } from '@/lib/utils'

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { itemId, rating } = body as { itemId: string; rating: 'easy' | 'medium' | 'hard' }

    if (!itemId || !rating) {
      return NextResponse.json(
        { error: 'Missing itemId or rating' },
        { status: 400 }
      )
    }

    // Calculate mastery change based on rating
    const masteryChangeMap: Record<string, number> = {
      easy: 0.15,
      medium: 0.05,
      hard: -0.1,
    }
    const masteryChange = masteryChangeMap[rating] || 0

    // Get current mastery
    const currentMastery = await prisma.skillMastery.findUnique({
      where: {
        userId_conceptId: {
          userId: session.user.id,
          conceptId: itemId,
        },
      },
    })

    const currentLevel = currentMastery?.masteryLevel || 0.3
    const newMastery = Math.max(0, Math.min(1, currentLevel + masteryChange))
    const practiceCount = (currentMastery?.practiceCount || 0) + 1

    // Calculate next review date
    const nextReview = getNextReviewDate(new Date(), newMastery, practiceCount)

    // Update mastery
    await prisma.skillMastery.upsert({
      where: {
        userId_conceptId: {
          userId: session.user.id,
          conceptId: itemId,
        },
      },
      create: {
        userId: session.user.id,
        conceptId: itemId,
        masteryLevel: newMastery,
        confidence: 0.5,
        practiceCount: 1,
        lastPracticed: new Date(),
        nextReview,
      },
      update: {
        masteryLevel: newMastery,
        confidence: Math.min(0.5 + practiceCount * 0.1, 1),
        practiceCount: { increment: 1 },
        lastPracticed: new Date(),
        nextReview,
      },
    })

    // Award XP based on rating
    const xpRewardMap: Record<string, number> = {
      easy: 30,
      medium: 20,
      hard: 10,
    }
    const xpReward = xpRewardMap[rating] || 10

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        xp: { increment: xpReward },
        lastActiveAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      newMastery,
      nextReview,
      xpEarned: xpReward,
    })
  } catch (error) {
    console.error('Practice submit error:', error)
    return NextResponse.json(
      { error: 'Failed to submit practice rating' },
      { status: 500 }
    )
  }
}
