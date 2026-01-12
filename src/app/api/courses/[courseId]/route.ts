import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const course = await prisma.course.findUnique({
      where: {
        id: params.courseId,
        userId: session.user.id,
      },
      include: {
        nodes: {
          include: {
            progress: {
              where: { userId: session.user.id },
            },
            prerequisites: {
              include: {
                prereq: true,
              },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    })

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Transform nodes to include progress and prerequisites
    const nodesWithProgress = course.nodes.map((node) => ({
      id: node.id,
      title: node.title,
      description: node.description,
      nodeType: node.nodeType,
      difficulty: node.difficulty,
      positionX: node.positionX,
      positionY: node.positionY,
      completed: node.progress.some((p) => p.completed),
      mastery: node.progress[0]?.score ? node.progress[0].score / 100 : 0,
      prerequisites: node.prerequisites.map((p) => p.prereqId),
    }))

    // Calculate averages
    const completedNodes = nodesWithProgress.filter((n) => n.completed)
    const avgMastery = completedNodes.length > 0
      ? completedNodes.reduce((sum, n) => sum + n.mastery, 0) / completedNodes.length
      : 0

    const totalTimeSpent = course.nodes.reduce((sum, node) => {
      const progress = node.progress[0]
      return sum + (progress?.timeSpent || 0)
    }, 0)

    return NextResponse.json({
      id: course.id,
      title: course.title,
      description: course.description,
      thumbnail: course.thumbnail,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
      nodes: nodesWithProgress,
      avgMastery,
      totalTimeSpent,
    })
  } catch (error) {
    console.error('Get course error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch course' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify ownership
    const course = await prisma.course.findUnique({
      where: {
        id: params.courseId,
        userId: session.user.id,
      },
    })

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Delete course (cascade will handle nodes, progress, etc.)
    await prisma.course.delete({
      where: { id: params.courseId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete course error:', error)
    return NextResponse.json(
      { error: 'Failed to delete course' },
      { status: 500 }
    )
  }
}
