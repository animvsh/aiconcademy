'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText,
  Upload,
  Link as LinkIcon,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  BookOpen,
  Settings,
  Wand2,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'

const steps = [
  { id: 1, title: 'Input Type', icon: FileText },
  { id: 2, title: 'Content', icon: BookOpen },
  { id: 3, title: 'Settings', icon: Settings },
  { id: 4, title: 'Generate', icon: Wand2 },
]

type InputType = 'text' | 'file' | 'url' | 'topic'

interface GenerationProgress {
  status: 'idle' | 'extracting' | 'structuring' | 'generating_lessons' | 'generating_quizzes' | 'complete' | 'error'
  progress: number
  message: string
  currentStep?: string
}

export default function NewCoursePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentStep, setCurrentStep] = useState(1)
  const [inputType, setInputType] = useState<InputType>('text')
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [difficulty, setDifficulty] = useState([0.5])
  const [includeQuizzes, setIncludeQuizzes] = useState(true)
  const [includeFlashcards, setIncludeFlashcards] = useState(true)
  const [nodeCount, setNodeCount] = useState([12])
  const [generationProgress, setGenerationProgress] = useState<GenerationProgress>({
    status: 'idle',
    progress: 0,
    message: '',
  })

  const inputTypes = [
    {
      id: 'text' as InputType,
      title: 'Paste Text',
      description: 'Paste any text content to generate a course',
      icon: FileText,
    },
    {
      id: 'topic' as InputType,
      title: 'Enter Topic',
      description: 'Just describe what you want to learn',
      icon: Sparkles,
    },
    {
      id: 'file' as InputType,
      title: 'Upload File',
      description: 'Upload PDF, TXT, or markdown files',
      icon: Upload,
    },
    {
      id: 'url' as InputType,
      title: 'From URL',
      description: 'Generate from a webpage or article',
      icon: LinkIcon,
    },
  ]

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return inputType !== null
      case 2:
        return content.trim().length > 10
      case 3:
        return true
      default:
        return false
    }
  }

  const handleGenerate = async () => {
    try {
      setGenerationProgress({
        status: 'extracting',
        progress: 10,
        message: 'Analyzing your content...',
        currentStep: 'Extracting key concepts',
      })

      const response = await fetch('/api/courses/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputType,
          content,
          title: title || undefined,
          settings: {
            difficulty: difficulty[0],
            includeQuizzes,
            includeFlashcards,
            targetNodeCount: nodeCount[0],
          },
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to generate course')
      }

      // Stream the response for progress updates
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('No response body')
      }

      let result = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        result += chunk

        // Parse progress updates from stream
        const lines = chunk.split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (data.progress) {
                setGenerationProgress(data.progress)
              }
              if (data.courseId) {
                toast({
                  title: 'Course Created!',
                  description: 'Your course has been generated successfully.',
                  variant: 'success',
                })
                router.push(`/courses/${data.courseId}`)
                return
              }
            } catch {
              // Not JSON, ignore
            }
          }
        }
      }

      // If we get here without a courseId, something went wrong
      throw new Error('Course generation completed but no course ID received')
    } catch (error) {
      console.error('Generation error:', error)
      setGenerationProgress({
        status: 'error',
        progress: 0,
        message: error instanceof Error ? error.message : 'An error occurred',
      })
      toast({
        title: 'Generation Failed',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      })
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {inputTypes.map((type) => (
              <motion.div
                key={type.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className={cn(
                    'cursor-pointer transition-all duration-200 hover:border-primary/50',
                    inputType === type.id && 'border-primary bg-primary/5 ring-2 ring-primary/20'
                  )}
                  onClick={() => setInputType(type.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          'p-3 rounded-xl transition-colors',
                          inputType === type.id
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        )}
                      >
                        <type.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{type.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {type.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )

      case 2:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Course Title (Optional)</Label>
              <Input
                id="title"
                placeholder="e.g., Introduction to Machine Learning"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Leave blank to auto-generate from content
              </p>
            </div>

            {inputType === 'text' || inputType === 'topic' ? (
              <div className="space-y-2">
                <Label htmlFor="content">
                  {inputType === 'topic' ? 'What do you want to learn?' : 'Paste your content'}
                </Label>
                <Textarea
                  id="content"
                  placeholder={
                    inputType === 'topic'
                      ? 'e.g., I want to learn about React hooks, including useState, useEffect, useContext, and custom hooks. Cover basics to advanced patterns.'
                      : 'Paste your text, article, or study material here...'
                  }
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[300px] resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  {content.length} characters
                </p>
              </div>
            ) : inputType === 'url' ? (
              <div className="space-y-2">
                <Label htmlFor="url">URL</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://example.com/article"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Upload File</Label>
                <div
                  className={cn(
                    'border-2 border-dashed rounded-xl p-12 text-center',
                    'hover:border-primary/50 transition-colors cursor-pointer'
                  )}
                  onClick={() => {
                    // Would open file picker
                    toast({
                      title: 'File Upload',
                      description: 'File upload coming soon! Use paste text for now.',
                    })
                  }}
                >
                  <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="font-medium">Click to upload or drag and drop</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    PDF, TXT, or Markdown (max 10MB)
                  </p>
                </div>
              </div>
            )}
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Target Difficulty</Label>
                  <span className="text-sm text-muted-foreground">
                    {difficulty[0] < 0.3 ? 'Beginner' : difficulty[0] < 0.7 ? 'Intermediate' : 'Advanced'}
                  </span>
                </div>
                <Slider
                  value={difficulty}
                  onValueChange={setDifficulty}
                  min={0}
                  max={1}
                  step={0.1}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Number of Concepts</Label>
                  <span className="text-sm text-muted-foreground">
                    ~{nodeCount[0]} nodes
                  </span>
                </div>
                <Slider
                  value={nodeCount}
                  onValueChange={setNodeCount}
                  min={5}
                  max={30}
                  step={1}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Include Quizzes</Label>
                  <p className="text-sm text-muted-foreground">
                    Add quiz questions to test understanding
                  </p>
                </div>
                <Switch
                  checked={includeQuizzes}
                  onCheckedChange={setIncludeQuizzes}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Include Flashcards</Label>
                  <p className="text-sm text-muted-foreground">
                    Generate flashcards for spaced repetition
                  </p>
                </div>
                <Switch
                  checked={includeFlashcards}
                  onCheckedChange={setIncludeFlashcards}
                />
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            {generationProgress.status === 'idle' ? (
              <div className="text-center py-8">
                <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center mb-6">
                  <Wand2 className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Ready to Generate</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  AI will analyze your content and create an interactive skill graph with lessons, quizzes, and practice exercises.
                </p>
                <Button
                  variant="gradient"
                  size="lg"
                  onClick={handleGenerate}
                  className="gap-2"
                >
                  <Sparkles className="h-5 w-5" />
                  Generate Course
                </Button>
              </div>
            ) : generationProgress.status === 'error' ? (
              <div className="text-center py-8">
                <div className="mx-auto w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
                  <span className="text-4xl">😕</span>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-destructive">
                  Generation Failed
                </h3>
                <p className="text-muted-foreground mb-6">
                  {generationProgress.message}
                </p>
                <Button onClick={handleGenerate} variant="outline">
                  Try Again
                </Button>
              </div>
            ) : generationProgress.status === 'complete' ? (
              <div className="text-center py-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="mx-auto w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-6"
                >
                  <Check className="h-10 w-10 text-green-500" />
                </motion.div>
                <h3 className="text-xl font-semibold mb-2 text-green-500">
                  Course Created!
                </h3>
                <p className="text-muted-foreground">
                  Redirecting to your new course...
                </p>
              </div>
            ) : (
              <div className="py-8">
                <div className="flex items-center justify-center mb-6">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  >
                    <Loader2 className="h-12 w-12 text-primary" />
                  </motion.div>
                </div>
                <div className="space-y-4 max-w-md mx-auto">
                  <div className="text-center">
                    <h3 className="font-semibold">{generationProgress.currentStep}</h3>
                    <p className="text-sm text-muted-foreground">
                      {generationProgress.message}
                    </p>
                  </div>
                  <Progress value={generationProgress.progress} className="h-2" />
                  <p className="text-xs text-center text-muted-foreground">
                    {generationProgress.progress}% complete
                  </p>
                </div>
              </div>
            )}
          </div>
        )
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">Create New Course</h1>
        <p className="text-muted-foreground mt-2">
          Transform any content into an interactive learning experience
        </p>
      </div>

      {/* Stepper */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={cn(
                  'flex items-center justify-center w-10 h-10 rounded-full transition-colors',
                  currentStep > step.id
                    ? 'bg-primary text-primary-foreground'
                    : currentStep === step.id
                    ? 'bg-primary text-primary-foreground ring-4 ring-primary/20'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {currentStep > step.id ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <step.icon className="h-5 w-5" />
                )}
              </div>
              <span
                className={cn(
                  'hidden sm:block ml-3 text-sm font-medium',
                  currentStep >= step.id ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {step.title}
              </span>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'hidden sm:block w-16 lg:w-24 h-0.5 mx-4',
                    currentStep > step.id ? 'bg-primary' : 'bg-muted'
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>{steps[currentStep - 1].title}</CardTitle>
          <CardDescription>
            {currentStep === 1 && 'Choose how you want to provide your learning content'}
            {currentStep === 2 && 'Enter the content you want to learn'}
            {currentStep === 3 && 'Customize your course settings'}
            {currentStep === 4 && 'Review and generate your course'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderStepContent()}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Navigation */}
      {currentStep < 4 && (
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
          >
            {currentStep === 3 ? 'Review' : 'Next'}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  )
}
