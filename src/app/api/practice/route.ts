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

    const userId = session.user.id
    const now = new Date()

    // Get items due for review (nextReview < now)
    const masteryItems = await prisma.skillMastery.findMany({
      where: {
        userId,
        OR: [
          { nextReview: { lte: now } },
          { masteryLevel: { lt: 0.7 } }, // Also include items with low mastery
        ],
      },
      orderBy: [
        { nextReview: 'asc' },
        { masteryLevel: 'asc' },
      ],
      take: 20,
    })

    // Get node details for each mastery item
    const nodeIds = masteryItems.map((m) => m.conceptId)

    const nodes = await prisma.skillNode.findMany({
      where: {
        id: { in: nodeIds },
        course: {
          userId,
        },
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    })

    // Create practice items from nodes
    const practiceItems = nodes.map((node) => {
      const mastery = masteryItems.find((m) => m.conceptId === node.id)
      let content: any = {}
      try {
        content = JSON.parse(node.content)
      } catch {
        content = {}
      }

      // Get quiz questions or key takeaways to create flashcard-like items
      const quiz = content.quiz || []
      const takeaways = content.keyTakeaways || []

      // Create a question from the first quiz question or generate from takeaways
      let question = node.title
      let answer = node.description || content.explanation?.slice(0, 200) || ''

      if (quiz.length > 0) {
        question = quiz[0].question
        answer = quiz[0].options[quiz[0].correct] + '\n\n' + quiz[0].explanation
      } else if (takeaways.length > 0) {
        question = `What are the key points about ${node.title}?`
        answer = takeaways.join('\n\n')
      }

      return {
        id: node.id,
        question,
        answer,
        courseId: node.course.id,
        courseTitle: node.course.title,
        nodeId: node.id,
        nodeTitle: node.title,
        difficulty: node.difficulty,
        lastPracticed: mastery?.lastPracticed?.toISOString(),
        masteryLevel: mastery?.masteryLevel || 0,
      }
    })

    return NextResponse.json({ items: practiceItems })
  } catch (error) {
    console.error('Practice fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch practice items' },
      { status: 500 }
    )
  }
}
