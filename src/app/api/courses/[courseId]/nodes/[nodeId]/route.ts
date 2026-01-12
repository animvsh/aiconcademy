import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: { courseId: string; nodeId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const node = await prisma.skillNode.findFirst({
      where: {
        id: params.nodeId,
        courseId: params.courseId,
        course: {
          userId: session.user.id,
        },
      },
      include: {
        progress: {
          where: { userId: session.user.id },
        },
        course: {
          include: {
            nodes: {
              orderBy: { order: 'asc' },
              select: { id: true, order: true },
            },
          },
        },
      },
    })

    if (!node) {
      return NextResponse.json({ error: 'Node not found' }, { status: 404 })
    }

    // Find previous and next nodes
    const currentIndex = node.course.nodes.findIndex((n) => n.id === params.nodeId)
    const prevNode = currentIndex > 0 ? node.course.nodes[currentIndex - 1] : null
    const nextNode = currentIndex < node.course.nodes.length - 1 ? node.course.nodes[currentIndex + 1] : null

    return NextResponse.json({
      id: node.id,
      title: node.title,
      description: node.description,
      content: node.content,
      nodeType: node.nodeType,
      difficulty: node.difficulty,
      completed: node.progress.some((p) => p.completed),
      score: node.progress[0]?.score,
      attempts: node.progress[0]?.attempts || 0,
      navigation: {
        prev: prevNode?.id,
        next: nextNode?.id,
      },
    })
  } catch (error) {
    console.error('Get node error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch lesson' },
      { status: 500 }
    )
  }
}
