'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RefreshCw,
  Trophy,
  Zap,
  BookOpen,
  ArrowLeft,
  Target,
  Clock,
  Sparkles,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Flashcard } from '@/components/practice/Flashcard'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'

interface PracticeItem {
  id: string
  question: string
  answer: string
  courseId: string
  courseTitle: string
  nodeId: string
  nodeTitle: string
  difficulty: number
  lastPracticed?: string
  masteryLevel: number
}

async function fetchPracticeItems() {
  const res = await fetch('/api/practice')
  if (!res.ok) throw new Error('Failed to fetch practice items')
  return res.json()
}

export default function PracticePage() {
  const router = useRouter()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [sessionStarted, setSessionStarted] = useState(false)
  const [sessionComplete, setSessionComplete] = useState(false)
  const [results, setResults] = useState<Array<{ id: string; rating: string }>>([])

  const { data, isLoading, error } = useQuery({
    queryKey: ['practice'],
    queryFn: fetchPracticeItems,
  })

  const submitMutation = useMutation({
    mutationFn: async (data: { itemId: string; rating: string }) => {
      const res = await fetch('/api/practice/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to submit rating')
      return res.json()
    },
  })

  const items: PracticeItem[] = data?.items || []
  const currentItem = items[currentIndex]

  const handleRate = async (rating: 'easy' | 'medium' | 'hard') => {
    if (!currentItem) return

    // Record result
    setResults([...results, { id: currentItem.id, rating }])

    // Submit to server
    await submitMutation.mutateAsync({
      itemId: currentItem.id,
      rating,
    })

    // Move to next item or complete session
    if (currentIndex < items.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      setSessionComplete(true)
      queryClient.invalidateQueries({ queryKey: ['practice'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    }
  }

  const startSession = () => {
    setSessionStarted(true)
    setCurrentIndex(0)
    setResults([])
    setSessionComplete(false)
  }

  const endSession = () => {
    setSessionStarted(false)
    setSessionComplete(false)
  }

  if (isLoading) {
    return <PracticeSkeleton />
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold mb-2">Failed to load practice items</h2>
        <Button onClick={() => router.refresh()}>Try Again</Button>
      </div>
    )
  }

  const easyCount = results.filter((r) => r.rating === 'easy').length
  const mediumCount = results.filter((r) => r.rating === 'medium').length
  const hardCount = results.filter((r) => r.rating === 'hard').length
  const totalXP = easyCount * 30 + mediumCount * 20 + hardCount * 10

  return (
    <div className="min-h-screen p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => sessionStarted ? endSession() : router.push('/dashboard')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {sessionStarted ? 'End Session' : 'Back'}
          </Button>

          {sessionStarted && !sessionComplete && (
            <div className="text-sm text-muted-foreground">
              {currentIndex + 1} of {items.length}
            </div>
          )}
        </motion.div>

        <AnimatePresence mode="wait">
          {!sessionStarted ? (
            /* Pre-session screen */
            <motion.div
              key="pre-session"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center"
            >
              <div className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center mb-6">
                <RefreshCw className="h-12 w-12 text-white" />
              </div>

              <h1 className="text-3xl font-bold mb-4">Practice Review</h1>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Review concepts using spaced repetition. Rate each card based on how well you remembered it.
              </p>

              {items.length === 0 ? (
                <Card className="p-8">
                  <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No items to review</h3>
                  <p className="text-muted-foreground mb-4">
                    Complete some lessons to build your review queue!
                  </p>
                  <Button onClick={() => router.push('/courses')}>
                    Go to Courses
                  </Button>
                </Card>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <Card className="p-4 text-center">
                      <Target className="h-6 w-6 mx-auto text-primary mb-2" />
                      <p className="text-2xl font-bold">{items.length}</p>
                      <p className="text-sm text-muted-foreground">Cards to review</p>
                    </Card>
                    <Card className="p-4 text-center">
                      <Clock className="h-6 w-6 mx-auto text-orange-500 mb-2" />
                      <p className="text-2xl font-bold">~{Math.ceil(items.length * 0.5)}</p>
                      <p className="text-sm text-muted-foreground">Minutes</p>
                    </Card>
                    <Card className="p-4 text-center">
                      <Zap className="h-6 w-6 mx-auto text-yellow-500 mb-2" />
                      <p className="text-2xl font-bold">+{items.length * 20}</p>
                      <p className="text-sm text-muted-foreground">Potential XP</p>
                    </Card>
                  </div>

                  <Button variant="gradient" size="lg" onClick={startSession}>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Start Practice
                  </Button>
                </>
              )}
            </motion.div>
          ) : sessionComplete ? (
            /* Session complete screen */
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mb-6"
              >
                <Trophy className="h-12 w-12 text-white" />
              </motion.div>

              <h2 className="text-3xl font-bold mb-2">Session Complete!</h2>
              <p className="text-muted-foreground mb-8">
                Great job! You reviewed {results.length} cards.
              </p>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <Card className="p-4 text-center border-green-500/50">
                  <p className="text-3xl font-bold text-green-500">{easyCount}</p>
                  <p className="text-sm text-muted-foreground">Easy</p>
                </Card>
                <Card className="p-4 text-center border-yellow-500/50">
                  <p className="text-3xl font-bold text-yellow-500">{mediumCount}</p>
                  <p className="text-sm text-muted-foreground">Medium</p>
                </Card>
                <Card className="p-4 text-center border-red-500/50">
                  <p className="text-3xl font-bold text-red-500">{hardCount}</p>
                  <p className="text-sm text-muted-foreground">Hard</p>
                </Card>
              </div>

              <Card className="p-6 mb-8 bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/20">
                <div className="flex items-center justify-center gap-3">
                  <Zap className="h-8 w-8 text-yellow-500" />
                  <div>
                    <p className="text-3xl font-bold">+{totalXP} XP</p>
                    <p className="text-sm text-muted-foreground">Earned this session</p>
                  </div>
                </div>
              </Card>

              <div className="flex gap-4 justify-center">
                <Button variant="outline" onClick={endSession}>
                  Done
                </Button>
                <Button variant="gradient" onClick={startSession}>
                  Practice Again
                </Button>
              </div>
            </motion.div>
          ) : (
            /* Active session */
            <motion.div
              key="session"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {/* Progress bar */}
              <div className="mb-6">
                <Progress
                  value={((currentIndex + 1) / items.length) * 100}
                  className="h-2"
                />
              </div>

              {/* Current card info */}
              <div className="text-center mb-6">
                <p className="text-sm text-muted-foreground">
                  From: {currentItem?.courseTitle}
                </p>
                <p className="font-medium">{currentItem?.nodeTitle}</p>
              </div>

              {/* Flashcard */}
              {currentItem && (
                <Flashcard
                  front={currentItem.question}
                  back={currentItem.answer}
                  onRate={handleRate}
                  className="max-w-lg mx-auto"
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function PracticeSkeleton() {
  return (
    <div className="min-h-screen p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="text-center">
          <Skeleton className="h-24 w-24 rounded-full mx-auto mb-6" />
          <Skeleton className="h-10 w-64 mx-auto mb-4" />
          <Skeleton className="h-6 w-96 mx-auto mb-8" />
          <div className="grid grid-cols-3 gap-4 mb-8">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="h-12 w-40 mx-auto" />
        </div>
      </div>
    </div>
  )
}
