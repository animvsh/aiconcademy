import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { openai } from '@/lib/openai'

export const maxDuration = 60 // Allow up to 60 seconds for generation

interface ConceptData {
  id: string
  title: string
  description: string
  difficulty: number
  prerequisites: string[]
  type: 'lesson' | 'quiz' | 'exercise' | 'flashcard'
}

interface CourseStructure {
  title: string
  description: string
  concepts: ConceptData[]
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { inputType, content, title: customTitle, settings } = body

    if (!content || content.trim().length < 10) {
      return NextResponse.json(
        { error: 'Content is too short. Please provide more material.' },
        { status: 400 }
      )
    }

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        const send = (data: any) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
        }

        try {
          // Step 1: Extract concepts
          send({
            progress: {
              status: 'extracting',
              progress: 10,
              message: 'Understanding your content...',
              currentStep: 'Extracting key concepts',
            },
          })

          const courseStructure = await extractConcepts(
            content,
            inputType,
            settings?.targetNodeCount || 12
          )

          send({
            progress: {
              status: 'structuring',
              progress: 30,
              message: 'Building knowledge graph...',
              currentStep: 'Creating skill structure',
            },
          })

          // Step 2: Generate lesson content for each concept
          const nodesWithContent: Array<{
            concept: ConceptData
            content: string
          }> = []

          for (let i = 0; i < courseStructure.concepts.length; i++) {
            const concept = courseStructure.concepts[i]
            const progressPercent = 30 + Math.floor((i / courseStructure.concepts.length) * 50)

            send({
              progress: {
                status: 'generating_lessons',
                progress: progressPercent,
                message: `Generating content for "${concept.title}"...`,
                currentStep: `Creating lesson ${i + 1} of ${courseStructure.concepts.length}`,
              },
            })

            const lessonContent = await generateLessonContent(
              concept,
              settings?.difficulty || 0.5,
              settings?.includeQuizzes !== false
            )

            nodesWithContent.push({
              concept,
              content: JSON.stringify(lessonContent),
            })
          }

          send({
            progress: {
              status: 'generating_quizzes',
              progress: 85,
              message: 'Adding practice exercises...',
              currentStep: 'Creating quizzes and flashcards',
            },
          })

          // Step 3: Save to database
          send({
            progress: {
              status: 'generating_quizzes',
              progress: 95,
              message: 'Saving your course...',
              currentStep: 'Finalizing course',
            },
          })

          const course = await saveCourse(
            session.user.id,
            customTitle || courseStructure.title,
            courseStructure.description,
            content,
            nodesWithContent
          )

          send({
            progress: {
              status: 'complete',
              progress: 100,
              message: 'Course created successfully!',
              currentStep: 'Complete',
            },
          })

          send({ courseId: course.id })

          controller.close()
        } catch (error) {
          console.error('Generation error:', error)
          send({
            progress: {
              status: 'error',
              progress: 0,
              message: error instanceof Error ? error.message : 'Failed to generate course',
            },
          })
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Course generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate course' },
      { status: 500 }
    )
  }
}

async function extractConcepts(
  content: string,
  inputType: string,
  targetNodeCount: number
): Promise<CourseStructure> {
  const prompt = `You are an expert curriculum designer. Analyze the following ${
    inputType === 'topic' ? 'topic request' : 'text content'
  } and extract key learning concepts to create a structured course.

${inputType === 'topic' ? 'Topic Request' : 'Content'}:
${content.slice(0, 8000)}

Create a skill graph with approximately ${targetNodeCount} concepts. Each concept should build on prerequisites when appropriate.

Return a JSON object with this exact structure:
{
  "title": "Course title that captures the main subject",
  "description": "A brief 1-2 sentence description of what learners will achieve",
  "concepts": [
    {
      "id": "concept_1",
      "title": "Concept name (concise)",
      "description": "What this concept teaches (1-2 sentences)",
      "difficulty": 0.1 to 1.0 (start with easier concepts),
      "prerequisites": ["id of prerequisite concepts, if any"],
      "type": "lesson" | "quiz" | "exercise"
    }
  ]
}

Guidelines:
- Start with foundational concepts (difficulty 0.1-0.3)
- Build to more complex topics (difficulty 0.4-0.7)
- End with advanced applications (difficulty 0.8-1.0)
- Create logical prerequisite chains
- Mix lesson, quiz, and exercise types
- Ensure IDs are unique and match prerequisite references

Return ONLY valid JSON, no markdown formatting.`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 4000,
    response_format: { type: 'json_object' },
  })

  const responseText = response.choices[0]?.message?.content || '{}'

  try {
    const parsed = JSON.parse(responseText) as CourseStructure

    // Validate the structure
    if (!parsed.title || !parsed.concepts || !Array.isArray(parsed.concepts)) {
      throw new Error('Invalid course structure returned')
    }

    // Ensure we have enough concepts
    if (parsed.concepts.length < 3) {
      throw new Error('Not enough concepts extracted from the content')
    }

    return parsed
  } catch (e) {
    console.error('Failed to parse concepts:', responseText)
    throw new Error('Failed to parse AI response. Please try again.')
  }
}

async function generateLessonContent(
  concept: ConceptData,
  targetDifficulty: number,
  includeQuiz: boolean
): Promise<{
  explanation: string
  keyTakeaways: string[]
  quiz?: Array<{
    question: string
    type: 'multiple_choice' | 'true_false'
    options: string[]
    correct: number
    explanation: string
  }>
}> {
  const prompt = `Create an engaging lesson for the following concept:

Title: ${concept.title}
Description: ${concept.description}
Difficulty Level: ${concept.difficulty} (scale 0-1, where 1 is hardest)
Target Audience Difficulty: ${targetDifficulty} (adjust explanation complexity accordingly)

Create a comprehensive but concise lesson that includes:
1. A clear explanation with examples and analogies
2. 3-5 key takeaways as bullet points
${includeQuiz ? '3. 2-3 practice questions to test understanding' : ''}

Return a JSON object:
{
  "explanation": "Markdown formatted explanation with examples. Use ## for subheadings, **bold** for emphasis, and \`code\` for technical terms.",
  "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  ${
    includeQuiz
      ? `"quiz": [
    {
      "question": "Question text",
      "type": "multiple_choice",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct": 0,
      "explanation": "Why this answer is correct"
    }
  ]`
      : ''
  }
}

Return ONLY valid JSON, no markdown formatting around it.`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 2000,
    response_format: { type: 'json_object' },
  })

  const responseText = response.choices[0]?.message?.content || '{}'

  try {
    return JSON.parse(responseText)
  } catch (e) {
    console.error('Failed to parse lesson content:', responseText)
    return {
      explanation: `# ${concept.title}\n\n${concept.description}\n\nContent generation encountered an issue. Please try regenerating this lesson.`,
      keyTakeaways: ['Content needs to be regenerated'],
    }
  }
}

async function saveCourse(
  userId: string,
  title: string,
  description: string,
  sourceText: string,
  nodes: Array<{ concept: ConceptData; content: string }>
): Promise<{ id: string }> {
  // Calculate positions for graph visualization
  const positionedNodes = calculateNodePositions(nodes)

  // Create the course with all nodes
  const course = await prisma.course.create({
    data: {
      title,
      description,
      sourceText: sourceText.slice(0, 10000), // Limit stored text
      userId,
      nodes: {
        create: positionedNodes.map((node, index) => ({
          title: node.concept.title,
          description: node.concept.description,
          content: node.content,
          nodeType: node.concept.type.toUpperCase(),
          difficulty: node.concept.difficulty,
          positionX: node.positionX,
          positionY: node.positionY,
          order: index,
        })),
      },
    },
    include: {
      nodes: true,
    },
  })

  // Create prerequisite relationships
  const nodeIdMap = new Map<string, string>()
  course.nodes.forEach((dbNode, index) => {
    nodeIdMap.set(nodes[index].concept.id, dbNode.id)
  })

  const prereqPromises: Promise<any>[] = []

  nodes.forEach((node, index) => {
    const dbNodeId = course.nodes[index].id
    node.concept.prerequisites.forEach((prereqConceptId) => {
      const prereqDbId = nodeIdMap.get(prereqConceptId)
      if (prereqDbId) {
        prereqPromises.push(
          prisma.skillNodePrereq.create({
            data: {
              nodeId: dbNodeId,
              prereqId: prereqDbId,
            },
          })
        )
      }
    })
  })

  await Promise.all(prereqPromises)

  return { id: course.id }
}

function calculateNodePositions(
  nodes: Array<{ concept: ConceptData; content: string }>
): Array<{ concept: ConceptData; content: string; positionX: number; positionY: number }> {
  // Group nodes by their tier (based on prerequisites)
  const tiers: Map<number, typeof nodes> = new Map()

  // Calculate tier for each node
  const nodeTiers: Map<string, number> = new Map()

  function getTier(conceptId: string, visited: Set<string> = new Set()): number {
    if (nodeTiers.has(conceptId)) {
      return nodeTiers.get(conceptId)!
    }

    if (visited.has(conceptId)) {
      return 0 // Circular dependency, break cycle
    }

    visited.add(conceptId)

    const node = nodes.find((n) => n.concept.id === conceptId)
    if (!node || node.concept.prerequisites.length === 0) {
      nodeTiers.set(conceptId, 0)
      return 0
    }

    const maxPrereqTier = Math.max(
      ...node.concept.prerequisites.map((prereq) => getTier(prereq, visited))
    )

    const tier = maxPrereqTier + 1
    nodeTiers.set(conceptId, tier)
    return tier
  }

  // Calculate tiers for all nodes
  nodes.forEach((node) => getTier(node.concept.id))

  // Group nodes by tier
  nodes.forEach((node) => {
    const tier = nodeTiers.get(node.concept.id) || 0
    if (!tiers.has(tier)) {
      tiers.set(tier, [])
    }
    tiers.get(tier)!.push(node)
  })

  // Calculate positions
  const horizontalSpacing = 250
  const verticalSpacing = 150

  const result: Array<{
    concept: ConceptData
    content: string
    positionX: number
    positionY: number
  }> = []

  tiers.forEach((tierNodes, tier) => {
    const tierWidth = tierNodes.length * horizontalSpacing
    const startX = -(tierWidth / 2) + horizontalSpacing / 2

    tierNodes.forEach((node, index) => {
      result.push({
        ...node,
        positionX: startX + index * horizontalSpacing,
        positionY: tier * verticalSpacing,
      })
    })
  })

  return result
}
