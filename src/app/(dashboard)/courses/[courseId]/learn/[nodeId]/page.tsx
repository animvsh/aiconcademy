'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  HelpCircle,
  Loader2,
  Trophy,
  XCircle,
  LightbulbIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'

interface QuizQuestion {
  question: string
  type: 'multiple_choice' | 'true_false'
  options: string[]
  correct: number
  explanation: string
}

interface LessonContent {
  explanation: string
  keyTakeaways: string[]
  quiz?: QuizQuestion[]
}

async function fetchLesson(courseId: string, nodeId: string) {
  const res = await fetch(`/api/courses/${courseId}/nodes/${nodeId}`)
  if (!res.ok) throw new Error('Failed to fetch lesson')
  return res.json()
}

export default function LessonPage({
  params,
}: {
  params: { courseId: string; nodeId: string }
}) {
  const router = useRouter()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [quizMode, setQuizMode] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [quizResults, setQuizResults] = useState<boolean[]>([])
  const [quizComplete, setQuizComplete] = useState(false)

  const { data: lesson, isLoading, error } = useQuery({
    queryKey: ['lesson', params.courseId, params.nodeId],
    queryFn: () => fetchLesson(params.courseId, params.nodeId),
  })

  const completeMutation = useMutation({
    mutationFn: async (score: number) => {
      const res = await fetch(
        `/api/courses/${params.courseId}/nodes/${params.nodeId}/complete`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ score }),
        }
      )
      if (!res.ok) throw new Error('Failed to complete lesson')
      return res.json()
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['course', params.courseId] })
      queryClient.invalidateQueries({ queryKey: ['lesson', params.courseId, params.nodeId] })

      toast({
        title: 'Lesson Complete!',
        description: `You earned ${data.xpEarned} XP!`,
        variant: 'success',
      })
    },
  })

  const content: LessonContent | null = lesson?.content
    ? JSON.parse(lesson.content)
    : null

  const handleStartQuiz = () => {
    setQuizMode(true)
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
    setQuizResults([])
    setQuizComplete(false)
  }

  const handleAnswerSelect = (value: string) => {
    if (!showExplanation) {
      setSelectedAnswer(value)
    }
  }

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return

    const currentQuestion = content?.quiz?.[currentQuestionIndex]
    if (!currentQuestion) return

    const isCorrect = parseInt(selectedAnswer) === currentQuestion.correct
    setQuizResults([...quizResults, isCorrect])
    setShowExplanation(true)
  }

  const handleNextQuestion = () => {
    if (!content?.quiz) return

    if (currentQuestionIndex < content.quiz.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    } else {
      // Quiz complete
      setQuizComplete(true)
      const correctCount = quizResults.filter(Boolean).length + (parseInt(selectedAnswer || '0') === content.quiz[currentQuestionIndex].correct ? 1 : 0)
      const score = Math.round((correctCount / content.quiz.length) * 100)
      completeMutation.mutate(score)
    }
  }

  const handleMarkComplete = () => {
    completeMutation.mutate(100)
  }

  const navigateToNode = (direction: 'prev' | 'next') => {
    if (!lesson?.navigation) return

    const targetId = direction === 'prev' ? lesson.navigation.prev : lesson.navigation.next
    if (targetId) {
      router.push(`/courses/${params.courseId}/learn/${targetId}`)
    }
  }

  if (isLoading) {
    return <LessonSkeleton />
  }

  if (error || !lesson) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold mb-2">Lesson not found</h2>
        <p className="text-muted-foreground mb-4">
          This lesson doesn&apos;t exist or couldn&apos;t be loaded.
        </p>
        <Button onClick={() => router.push(`/courses/${params.courseId}`)}>
          Back to Course
        </Button>
      </div>
    )
  }

  const currentQuestion = content?.quiz?.[currentQuestionIndex]

  return (
    <div className="min-h-screen bg-background">
      {/* Top Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50">
        <Progress
          value={quizMode && content?.quiz
            ? ((currentQuestionIndex + 1) / content.quiz.length) * 100
            : lesson.completed ? 100 : 50
          }
          className="h-1 rounded-none"
        />
      </div>

      <div className="container max-w-4xl mx-auto p-6 pt-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => router.push(`/courses/${params.courseId}`)}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Course
          </Button>

          <div className="flex items-center gap-2">
            {lesson.completed && (
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Completed
              </Badge>
            )}
            <Badge variant="outline">{lesson.nodeType}</Badge>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {!quizMode ? (
            /* Lesson Content */
            <motion.div
              key="lesson"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Card className="mb-8">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <Badge variant="outline">
                      {lesson.difficulty < 0.3
                        ? 'Beginner'
                        : lesson.difficulty < 0.7
                        ? 'Intermediate'
                        : 'Advanced'}
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl">{lesson.title}</CardTitle>
                  {lesson.description && (
                    <p className="text-muted-foreground mt-2">
                      {lesson.description}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  {content?.explanation ? (
                    <div className="prose prose-slate dark:prose-invert max-w-none">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ node, className, children, ...props }) {
                            const match = /language-(\w+)/.exec(className || '')
                            const isInline = !match
                            return !isInline ? (
                              <SyntaxHighlighter
                                style={oneDark as any}
                                language={match[1]}
                                PreTag="div"
                              >
                                {String(children).replace(/\n$/, '')}
                              </SyntaxHighlighter>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            )
                          },
                        }}
                      >
                        {content.explanation}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      No content available for this lesson.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Key Takeaways */}
              {content?.keyTakeaways && content.keyTakeaways.length > 0 && (
                <Card className="mb-8 border-primary/20 bg-primary/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <LightbulbIcon className="h-5 w-5 text-primary" />
                      Key Takeaways
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {content.keyTakeaways.map((takeaway, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                          <span>{takeaway}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={() => navigateToNode('prev')}
                  disabled={!lesson.navigation?.prev}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>

                <div className="flex gap-2">
                  {content?.quiz && content.quiz.length > 0 && (
                    <Button variant="gradient" onClick={handleStartQuiz}>
                      <HelpCircle className="h-4 w-4 mr-2" />
                      Take Quiz ({content.quiz.length} questions)
                    </Button>
                  )}

                  {!lesson.completed && (!content?.quiz || content.quiz.length === 0) && (
                    <Button
                      variant="gradient"
                      onClick={handleMarkComplete}
                      disabled={completeMutation.isPending}
                    >
                      {completeMutation.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                      )}
                      Mark Complete
                    </Button>
                  )}
                </div>

                <Button
                  variant="outline"
                  onClick={() => navigateToNode('next')}
                  disabled={!lesson.navigation?.next}
                >
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          ) : quizComplete ? (
            /* Quiz Results */
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center mb-6"
              >
                <Trophy className="h-12 w-12 text-white" />
              </motion.div>

              <h2 className="text-3xl font-bold mb-2">Quiz Complete!</h2>
              <p className="text-xl text-muted-foreground mb-8">
                You got {quizResults.filter(Boolean).length} out of {content?.quiz?.length} correct
              </p>

              <div className="flex justify-center gap-4">
                <Button variant="outline" onClick={() => setQuizMode(false)}>
                  Review Lesson
                </Button>
                <Button
                  variant="gradient"
                  onClick={() => navigateToNode('next')}
                  disabled={!lesson.navigation?.next}
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          ) : (
            /* Quiz Question */
            <motion.div
              key={`question-${currentQuestionIndex}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">
                      Question {currentQuestionIndex + 1} of {content?.quiz?.length}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setQuizMode(false)}
                    >
                      Exit Quiz
                    </Button>
                  </div>
                  <CardTitle className="text-xl mt-4">
                    {currentQuestion?.question}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup
                    value={selectedAnswer || ''}
                    onValueChange={handleAnswerSelect}
                    className="space-y-3"
                  >
                    {currentQuestion?.options.map((option, index) => {
                      const isCorrect = index === currentQuestion.correct
                      const isSelected = selectedAnswer === String(index)

                      return (
                        <motion.div
                          key={index}
                          whileHover={{ scale: showExplanation ? 1 : 1.02 }}
                          className={cn(
                            'flex items-center space-x-3 p-4 rounded-lg border transition-colors cursor-pointer',
                            showExplanation
                              ? isCorrect
                                ? 'border-green-500 bg-green-500/10'
                                : isSelected
                                ? 'border-red-500 bg-red-500/10'
                                : ''
                              : isSelected
                              ? 'border-primary bg-primary/10'
                              : 'hover:border-primary/50'
                          )}
                          onClick={() => handleAnswerSelect(String(index))}
                        >
                          <RadioGroupItem
                            value={String(index)}
                            id={`option-${index}`}
                            disabled={showExplanation}
                          />
                          <Label
                            htmlFor={`option-${index}`}
                            className="flex-1 cursor-pointer"
                          >
                            {option}
                          </Label>
                          {showExplanation && isCorrect && (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                          )}
                          {showExplanation && isSelected && !isCorrect && (
                            <XCircle className="h-5 w-5 text-red-500" />
                          )}
                        </motion.div>
                      )
                    })}
                  </RadioGroup>

                  {showExplanation && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 p-4 rounded-lg bg-muted"
                    >
                      <h4 className="font-semibold mb-2">Explanation</h4>
                      <p className="text-muted-foreground">
                        {currentQuestion?.explanation}
                      </p>
                    </motion.div>
                  )}

                  <div className="flex justify-end mt-6">
                    {!showExplanation ? (
                      <Button
                        onClick={handleSubmitAnswer}
                        disabled={selectedAnswer === null}
                      >
                        Check Answer
                      </Button>
                    ) : (
                      <Button variant="gradient" onClick={handleNextQuestion}>
                        {currentQuestionIndex < (content?.quiz?.length || 0) - 1
                          ? 'Next Question'
                          : 'See Results'}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function LessonSkeleton() {
  return (
    <div className="container max-w-4xl mx-auto p-6 pt-8">
      <div className="flex items-center justify-between mb-8">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-6 w-24" />
      </div>
      <Skeleton className="h-[600px] w-full rounded-xl" />
    </div>
  )
}
