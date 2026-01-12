'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Flame } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StreakCounterProps {
  streak: number
  className?: string
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function StreakCounter({
  streak,
  className,
  showLabel = true,
  size = 'md',
}: StreakCounterProps) {
  const sizeClasses = {
    sm: 'h-8 text-sm',
    md: 'h-12 text-lg',
    lg: 'h-16 text-2xl',
  }

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  }

  const isMilestone = streak > 0 && streak % 7 === 0

  return (
    <motion.div
      className={cn(
        'flex items-center gap-2 px-4 rounded-full',
        'bg-gradient-to-r from-orange-100 to-amber-100',
        'dark:from-orange-900/30 dark:to-amber-900/30',
        sizeClasses[size],
        isMilestone && 'ring-2 ring-orange-400 shadow-lg shadow-orange-400/30',
        className
      )}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <motion.div
        animate={streak > 0 ? {
          scale: [1, 1.2, 1],
        } : {}}
        transition={{
          duration: 0.5,
          repeat: Infinity,
          repeatDelay: 1.5,
        }}
      >
        <Flame
          className={cn(
            iconSizes[size],
            streak > 0 ? 'text-orange-500' : 'text-muted-foreground',
            streak > 0 && 'drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]'
          )}
        />
      </motion.div>

      <AnimatePresence mode="popLayout">
        <motion.span
          key={streak}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          className={cn(
            'font-bold',
            streak > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-muted-foreground'
          )}
        >
          {streak}
        </motion.span>
      </AnimatePresence>

      {showLabel && (
        <span className="text-sm text-muted-foreground hidden sm:inline">
          day streak
        </span>
      )}

      {/* Celebration effect for milestones */}
      {isMilestone && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.5, 0] }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0 rounded-full bg-orange-400/20"
        />
      )}
    </motion.div>
  )
}
