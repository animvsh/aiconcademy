'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Play,
  BarChart3,
  BookOpen,
  Target,
  Clock,
  Trash2,
  Share2,
  MoreVertical,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { SkillGraph, SkillNodeData } from '@/components/graph/SkillGraph'
import { useToast } from '@/components/ui/use-toast'

async function fetchCourse(courseId: string) {
  const res = await fetch(`/api/courses/${courseId}`)
  if (!res.ok) throw new Error('Failed to fetch course')
  return res.json()
}

export default function CoursePage({ params }: { params: { courseId: string } }) {
  const router = useRouter()
  const { toast } = useToast()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const { data: course, isLoading, error } = useQuery({
    queryKey: ['course', params.courseId],
    queryFn: () => fetchCourse(params.courseId),
  })

  const handleNodeClick = (nodeId: string) => {
    router.push(`/courses/${params.courseId}/learn/${nodeId}`)
  }

  const handleStartLearning = () => {
    if (course?.nodes?.length > 0) {
      // Find the first uncompleted node or the first node
      const firstUncompleted = course.nodes.find((n: any) => !n.completed)
      const targetNode = firstUncompleted || course.nodes[0]
      router.push(`/courses/${params.courseId}/learn/${targetNode.id}`)
    }
  }

  const handleDelete = async () => {
    try {
      setIsDeleting(true)
      const res = await fetch(`/api/courses/${params.courseId}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Failed to delete course')

      toast({
        title: 'Course deleted',
        description: 'The course has been permanently deleted.',
      })

      router.push('/courses')
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete course. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setShowDeleteDialog(false)
    }
  }

  if (isLoading) {
    return <CoursePageSkeleton />
  }

  if (error || !course) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold mb-2">Course not found</h2>
        <p className="text-muted-foreground mb-4">
          The course you&apos;re looking for doesn&apos;t exist or has been deleted.
        </p>
        <Button onClick={() => router.push('/courses')}>Back to Courses</Button>
      </div>
    )
  }

  const completedNodes = course.nodes?.filter((n: any) => n.completed).length || 0
  const totalNodes = course.nodes?.length || 0
  const progressPercent = totalNodes > 0 ? (completedNodes / totalNodes) * 100 : 0

  // Transform nodes for the skill graph
  const graphNodes: SkillNodeData[] = (course.nodes || []).map((node: any) => ({
    id: node.id,
    title: node.title,
    description: node.description,
    nodeType: node.nodeType,
    difficulty: node.difficulty,
    completed: node.completed || false,
    mastery: node.mastery || 0,
    positionX: node.positionX,
    positionY: node.positionY,
    prerequisites: node.prerequisites || [],
  }))

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/courses')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{course.title}</h1>
              <p className="text-muted-foreground mt-1">{course.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="gradient" onClick={handleStartLearning}>
              <Play className="h-4 w-4 mr-2" />
              {completedNodes > 0 ? 'Continue Learning' : 'Start Learning'}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Course
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Course
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Progress</p>
                <p className="text-xl font-bold">{Math.round(progressPercent)}%</p>
              </div>
            </div>
            <Progress value={progressPercent} className="mt-3 h-1.5" />
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Target className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-xl font-bold">
                  {completedNodes}/{totalNodes}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <BarChart3 className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Mastery</p>
                <p className="text-xl font-bold">
                  {Math.round((course.avgMastery || 0) * 100)}%
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <Clock className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Time Spent</p>
                <p className="text-xl font-bold">
                  {Math.round((course.totalTimeSpent || 0) / 60)}m
                </p>
              </div>
            </div>
          </Card>
        </div>
      </motion.div>

      {/* Skill Graph */}
      <div className="flex-1 relative">
        {graphNodes.length > 0 ? (
          <SkillGraph
            nodes={graphNodes}
            onNodeClick={handleNodeClick}
            className="w-full h-full"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg">No lessons yet</h3>
              <p className="text-muted-foreground">
                This course doesn&apos;t have any lessons generated.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{course.title}&quot;? This action
              cannot be undone and will remove all your progress.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function CoursePageSkeleton() {
  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b">
        <div className="flex items-start gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="flex-1">
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-36" />
        </div>
        <div className="grid grid-cols-4 gap-4 mt-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-8">
        <Skeleton className="w-full h-full" />
      </div>
    </div>
  )
}
