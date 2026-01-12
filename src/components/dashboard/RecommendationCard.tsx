'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { BookOpen, RefreshCw, Zap, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Recommendation {
  nodeId: string
  type: 'review' | 'new' | 'challenge'
  priority: number
  reason: string
  title?: string
  courseId?: string
}

interface RecommendationCardProps {
  recommendation: Recommendation
}

const typeConfig = {
  review: {
    icon: RefreshCw,
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
    label: 'Review',
  },
  new: {
    icon: BookOpen,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    label: 'New',
  },
  challenge: {
    icon: Zap,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    label: 'Challenge',
  },
}

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const config = typeConfig[recommendation.type]
  const Icon = config.icon

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Link
        href={recommendation.courseId ? `/courses/${recommendation.courseId}/learn/${recommendation.nodeId}` : '#'}
        className={cn(
          'flex items-center gap-3 p-3 rounded-lg border transition-colors',
          'hover:bg-accent hover:border-primary/20'
        )}
      >
        <div className={cn('p-2 rounded-lg', config.bg)}>
          <Icon className={cn('h-4 w-4', config.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn('text-xs font-medium', config.color)}>
              {config.label}
            </span>
          </div>
          <p className="text-sm font-medium truncate">
            {recommendation.title || 'Continue learning'}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {recommendation.reason}
          </p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </Link>
    </motion.div>
  )
}
