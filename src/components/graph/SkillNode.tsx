'use client'

import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import { motion } from 'framer-motion'
import { BookOpen, CheckCircle2, HelpCircle, Dumbbell, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SkillNodeProps {
  data: {
    title: string
    description?: string
    nodeType: string
    difficulty: number
    completed: boolean
    mastery: number
    onClick?: () => void
  }
}

const typeIcons = {
  LESSON: BookOpen,
  QUIZ: HelpCircle,
  EXERCISE: Dumbbell,
  FLASHCARD: BookOpen,
  PROJECT: Dumbbell,
  MILESTONE: CheckCircle2,
}

function SkillNodeComponent({ data }: SkillNodeProps) {
  const Icon = typeIcons[data.nodeType as keyof typeof typeIcons] || BookOpen
  const isLocked = !data.completed && data.mastery === 0

  const getStatusColor = () => {
    if (data.completed) return 'border-green-500 bg-green-500/10'
    if (data.mastery > 0.7) return 'border-yellow-500 bg-yellow-500/10'
    if (data.mastery > 0) return 'border-orange-500 bg-orange-500/10'
    return 'border-primary/50 bg-card'
  }

  const getDifficultyColor = () => {
    if (data.difficulty < 0.3) return 'bg-green-500'
    if (data.difficulty < 0.7) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        'relative rounded-xl border-2 shadow-lg cursor-pointer transition-all',
        'min-w-[180px] max-w-[220px]',
        getStatusColor(),
        data.completed && 'ring-2 ring-green-500/30'
      )}
      onClick={data.onClick}
    >
      {/* Top handle for incoming connections */}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-primary !w-3 !h-3 !border-2 !border-background"
      />

      {/* Progress ring overlay */}
      {data.mastery > 0 && !data.completed && (
        <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-background border-2 border-primary flex items-center justify-center">
          <span className="text-xs font-bold text-primary">
            {Math.round(data.mastery * 100)}%
          </span>
        </div>
      )}

      {/* Completed checkmark */}
      {data.completed && (
        <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
          <CheckCircle2 className="w-5 h-5 text-white" />
        </div>
      )}

      <div className="p-4">
        {/* Header with icon and type */}
        <div className="flex items-center gap-2 mb-2">
          <div
            className={cn(
              'p-2 rounded-lg',
              data.completed
                ? 'bg-green-500/20 text-green-500'
                : 'bg-primary/20 text-primary'
            )}
          >
            <Icon className="w-4 h-4" />
          </div>
          <span className="text-xs text-muted-foreground uppercase tracking-wider">
            {data.nodeType}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-sm leading-tight line-clamp-2 mb-2">
          {data.title}
        </h3>

        {/* Description */}
        {data.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
            {data.description}
          </p>
        )}

        {/* Difficulty indicator */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full', getDifficultyColor())}
              style={{ width: `${data.difficulty * 100}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground">
            {data.difficulty < 0.3 ? 'Easy' : data.difficulty < 0.7 ? 'Medium' : 'Hard'}
          </span>
        </div>
      </div>

      {/* Bottom handle for outgoing connections */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-primary !w-3 !h-3 !border-2 !border-background"
      />
    </motion.div>
  )
}

export const SkillNode = memo(SkillNodeComponent)
