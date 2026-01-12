import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getRecommendations } from '@/lib/adaptive'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id

    // Fetch user data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        xp: true,
        level: true,
        currentStreak: true,
        longestStreak: true,
        lastActiveAt: true,
        settings: {
          select: {
            dailyGoal: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Fetch user's courses with progress
    const courses = await prisma.course.findMany({
      where: { userId },
      include: {
        nodes: {
          include: {
            progress: {
              where: { userId },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 10,
    })

    // Calculate course progress for each course
    const coursesWithProgress = courses.map((course) => {
      const totalNodes = course.nodes.length
      const completedNodes = course.nodes.filter((node) =>
        node.progress.some((p) => p.completed)
      ).length

      return {
        id: course.id,
        title: course.title,
        description: course.description,
        thumbnail: course.thumbnail,
        totalNodes,
        completedNodes,
        progress: totalNodes > 0 ? (completedNodes / totalNodes) * 100 : 0,
        updatedAt: course.updatedAt,
      }
    })

    // Calculate daily progress (lessons completed today)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const dailyProgress = await prisma.progress.count({
      where: {
        userId,
        completed: true,
        updatedAt: {
          gte: today,
        },
      },
    })

    // Get weekly progress for chart
    const weeklyProgress = await getWeeklyProgress(userId)

    // Get recommendations
    const allNodes = courses.flatMap((course) =>
      course.nodes.map((node) => ({
        id: node.id,
        courseId: course.id,
        title: node.title,
        difficulty: node.difficulty,
        completed: node.progress.some((p) => p.completed),
        mastery: null, // Would need to join with SkillMastery
        prerequisites: [], // Would need to fetch from SkillNodePrereq
      }))
    )

    const rawRecommendations = getRecommendations(allNodes, 5)

    // Enrich recommendations with node titles
    const recommendations = rawRecommendations.map((rec) => {
      const node = allNodes.find((n) => n.id === rec.nodeId)
      return {
        ...rec,
        title: node?.title || 'Unknown',
        courseId: node?.courseId,
      }
    })

    // Calculate stats
    const stats = {
      coursesCompleted: courses.filter((c) =>
        c.nodes.length > 0 &&
        c.nodes.every((n) => n.progress.some((p) => p.completed))
      ).length,
      lessonsCompleted: await prisma.progress.count({
        where: { userId, completed: true },
      }),
      totalXP: user.xp,
      masteryAvg: 0, // Would calculate from SkillMastery
    }

    return NextResponse.json({
      user: {
        ...user,
        dailyGoal: user.settings?.dailyGoal || 10,
        dailyProgress,
      },
      courses: coursesWithProgress,
      recommendations,
      weeklyProgress,
      stats,
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}

async function getWeeklyProgress(userId: string) {
  const today = new Date()
  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)
  weekAgo.setHours(0, 0, 0, 0)

  const progress = await prisma.progress.findMany({
    where: {
      userId,
      completed: true,
      updatedAt: {
        gte: weekAgo,
      },
    },
    select: {
      updatedAt: true,
    },
  })

  // Group by date
  const byDate: Record<string, number> = {}
  progress.forEach((p) => {
    const date = p.updatedAt.toISOString().split('T')[0]
    byDate[date] = (byDate[date] || 0) + 1
  })

  // Generate array for last 7 days
  const result = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    result.push({
      date: dateStr,
      lessonsCompleted: byDate[dateStr] || 0,
      xpEarned: (byDate[dateStr] || 0) * 50, // Estimate 50 XP per lesson
    })
  }

  return result
}
