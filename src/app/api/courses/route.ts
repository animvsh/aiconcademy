import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const courses = await prisma.course.findMany({
      where: { userId: session.user.id },
      include: {
        nodes: {
          include: {
            progress: {
              where: { userId: session.user.id },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    })

    // Transform courses to include progress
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
        createdAt: course.createdAt,
        updatedAt: course.updatedAt,
      }
    })

    return NextResponse.json({ courses: coursesWithProgress })
  } catch (error) {
    console.error('Get courses error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    )
  }
}
