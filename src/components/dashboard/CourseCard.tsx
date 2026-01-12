'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { BookOpen, Clock, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

interface CourseCardProps {
  id: string
  title: string
  description?: string | null
  progress: number
  totalNodes: number
  completedNodes: number
  lastAccessed?: Date
  className?: string
}

export function CourseCard({
  id,
  title,
  description,
  progress,
  totalNodes,
  completedNodes,
  lastAccessed,
  className,
}: CourseCardProps) {
  const formatLastAccessed = (date?: Date) => {
    if (!date) return 'Not started'
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    return date.toLocaleDateString()
  }

  return (
    <Link href={`/dashboard/courses/${id}`}>
      <motion.div
        whileHover={{ scale: 1.02, y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
      >
        <Card
          className={cn(
            'overflow-hidden cursor-pointer transition-all duration-300',
            'hover:shadow-lg hover:shadow-primary/10 hover:border-primary/30',
            className
          )}
        >
          {/* Top gradient accent */}
          <div className="h-2 bg-gradient-to-r from-primary via-purple-500 to-pink-500" />

          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg truncate">{title}</h3>
                {description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                    {description}
                  </p>
                )}
              </div>
              <Badge variant={progress === 100 ? 'success' : 'secondary'}>
                {progress === 100 ? 'Complete' : 'In Progress'}
              </Badge>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardContent>

          <CardFooter className="px-6 py-4 bg-muted/30 border-t">
            <div className="flex items-center justify-between w-full text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" />
                <span>{completedNodes}/{totalNodes} lessons</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                <span>{formatLastAccessed(lastAccessed)}</span>
              </div>
            </div>
          </CardFooter>
        </Card>
      </motion.div>
    </Link>
  )
}
