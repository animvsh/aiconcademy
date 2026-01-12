import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface ConceptExtraction {
  title: string
  description: string
  concepts: Concept[]
}

export interface Concept {
  id: string
  title: string
  description: string
  difficulty: number
  prerequisites: string[]
  type: 'lesson' | 'quiz' | 'exercise' | 'flashcard' | 'project' | 'milestone'
}

export interface LessonContent {
  content: string
  keyTakeaways: string[]
  examples: string[]
}

export interface QuizQuestion {
  question: string
  type: 'multiple_choice' | 'fill_blank' | 'true_false'
  options?: string[]
  correct: number | string | boolean
  explanation: string
}

export async function extractConcepts(inputText: string): Promise<ConceptExtraction> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are an expert curriculum designer. Analyze the provided text and extract key learning concepts to create an adaptive learning course.

Return a JSON object with this exact structure:
{
  "title": "Course title based on content",
  "description": "Brief 1-2 sentence description",
  "concepts": [
    {
      "id": "unique_snake_case_id",
      "title": "Concept name",
      "description": "What this concept teaches",
      "difficulty": 0.1 to 1.0 (float),
      "prerequisites": ["id1", "id2"] or [] if none,
      "type": "lesson" | "quiz" | "exercise"
    }
  ]
}

Guidelines:
- Extract 10-20 concepts for a comprehensive course
- Ensure concepts build on each other logically
- Start with foundational concepts (low difficulty) and progress to advanced
- Include a mix of lesson (70%), quiz (20%), and exercise (10%) types
- Prerequisites should reference other concept IDs in the array
- Difficulty should range from 0.1 (beginner) to 1.0 (expert)`,
      },
      {
        role: 'user',
        content: `Analyze this text and extract learning concepts:\n\n${inputText}`,
      },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0].message.content
  if (!content) throw new Error('No content in response')

  return JSON.parse(content) as ConceptExtraction
}

export async function generateLessonContent(
  conceptTitle: string,
  conceptDescription: string,
  difficulty: number,
  courseContext: string
): Promise<LessonContent> {
  const difficultyLabel = difficulty < 0.3 ? 'beginner' : difficulty < 0.7 ? 'intermediate' : 'advanced'

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are an engaging educational content creator. Create a lesson that teaches concepts clearly with practical examples.

Return a JSON object with this structure:
{
  "content": "Full lesson content in markdown format",
  "keyTakeaways": ["takeaway1", "takeaway2", "takeaway3"],
  "examples": ["example1", "example2"]
}

Guidelines:
- Use clear, conversational language
- Include code examples if relevant (with syntax highlighting)
- Use analogies to explain complex concepts
- Break down information into digestible sections
- Include practical, real-world examples
- Length: 500-800 words for the main content`,
      },
      {
        role: 'user',
        content: `Create an engaging ${difficultyLabel} lesson for:

Topic: ${conceptTitle}
Description: ${conceptDescription}
Course Context: ${courseContext}

Make it interactive and memorable.`,
      },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0].message.content
  if (!content) throw new Error('No content in response')

  return JSON.parse(content) as LessonContent
}

export async function generateQuizQuestions(
  conceptTitle: string,
  conceptDescription: string,
  difficulty: number,
  count: number = 5
): Promise<QuizQuestion[]> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are an assessment expert. Create quiz questions that test understanding, not just memorization.

Return a JSON object with this structure:
{
  "questions": [
    {
      "question": "Question text",
      "type": "multiple_choice" | "fill_blank" | "true_false",
      "options": ["A", "B", "C", "D"] (for multiple_choice only),
      "correct": 0 (index for multiple_choice) | "answer text" (for fill_blank) | true/false,
      "explanation": "Why this answer is correct"
    }
  ]
}

Guidelines:
- Create questions that test understanding, not just recall
- Include scenario-based questions when possible
- Ensure wrong answers are plausible but clearly incorrect
- Provide helpful explanations that teach, not just confirm
- Mix question types for variety`,
      },
      {
        role: 'user',
        content: `Create ${count} quiz questions for:

Topic: ${conceptTitle}
Description: ${conceptDescription}
Difficulty: ${difficulty} (0-1 scale)

Ensure questions match the difficulty level.`,
      },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0].message.content
  if (!content) throw new Error('No content in response')

  const parsed = JSON.parse(content)
  return parsed.questions as QuizQuestion[]
}

export async function generateFlashcards(
  conceptTitle: string,
  conceptDescription: string,
  count: number = 10
): Promise<{ front: string; back: string }[]> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a flashcard expert. Create effective flashcards that promote active recall.

Return a JSON object with this structure:
{
  "flashcards": [
    {
      "front": "Question or prompt",
      "back": "Answer or explanation"
    }
  ]
}

Guidelines:
- Keep front side concise (question or key term)
- Back side should be clear and complete
- Focus on key concepts and definitions
- Include practical application questions
- Avoid yes/no questions when possible`,
      },
      {
        role: 'user',
        content: `Create ${count} flashcards for:

Topic: ${conceptTitle}
Description: ${conceptDescription}`,
      },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0].message.content
  if (!content) throw new Error('No content in response')

  const parsed = JSON.parse(content)
  return parsed.flashcards as { front: string; back: string }[]
}

export async function generateCourseFromTopic(topic: string): Promise<ConceptExtraction> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are an expert curriculum designer. Create a comprehensive learning course structure for any topic.

Return a JSON object with this exact structure:
{
  "title": "Course title",
  "description": "Brief 1-2 sentence description",
  "concepts": [
    {
      "id": "unique_snake_case_id",
      "title": "Concept name",
      "description": "What this concept teaches",
      "difficulty": 0.1 to 1.0 (float),
      "prerequisites": ["id1", "id2"] or [] if none,
      "type": "lesson" | "quiz" | "exercise"
    }
  ]
}

Guidelines:
- Create 10-15 concepts for a complete course
- Start with fundamentals and build to advanced topics
- Ensure logical progression of concepts
- Include practical exercises where appropriate
- Mix lesson, quiz, and exercise types`,
      },
      {
        role: 'user',
        content: `Create a comprehensive learning course for: ${topic}

Design a course that takes someone from beginner to competent.`,
      },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0].message.content
  if (!content) throw new Error('No content in response')

  return JSON.parse(content) as ConceptExtraction
}
