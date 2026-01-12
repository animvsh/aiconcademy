'use client'

import { motion } from 'framer-motion'
import { LucideIcon, Flame } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

interface StatsCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  description?: string
  subtitle?: string
  color?: string
  progress?: number
  showStreak?: boolean
  trend?: {
    value: number
    isPositive: boolean
  }
  className?: string
  iconClassName?: string
  delay?: number
}

const colorClasses: Record<string, string> = {
  purple: 'bg-purple-500/10 text-purple-500',
  green: 'bg-green-500/10 text-green-500',
  blue: 'bg-blue-500/10 text-blue-500',
  orange: 'bg-orange-500/10 text-orange-500',
  pink: 'bg-pink-500/10 text-pink-500',
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  subtitle,
  color = 'purple',
  progress,
  showStreak,
  trend,
  className,
  iconClassName,
  delay = 0,
}: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
    >
      <Card className={cn('overflow-hidden', className)}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                {title}
              </p>
              <div className="flex items-center gap-2">
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: delay + 0.2 }}
                  className="text-3xl font-bold"
                >
                  {value}
                </motion.p>
                {showStreak && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: delay + 0.3, type: 'spring' }}
                  >
                    <Flame className="h-6 w-6 text-orange-500" />
                  </motion.div>
                )}
              </div>
              {subtitle && (
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              )}
              {description && (
                <p className="text-xs text-muted-foreground">{description}</p>
              )}
              {trend && (
                <div
                  className={cn(
                    'flex items-center gap-1 text-sm',
                    trend.isPositive ? 'text-green-500' : 'text-red-500'
                  )}
                >
                  <span>{trend.isPositive ? '+' : ''}{trend.value}%</span>
                  <span className="text-muted-foreground">vs last week</span>
                </div>
              )}
            </div>
            <div
              className={cn(
                'p-3 rounded-xl',
                colorClasses[color] || colorClasses.purple,
                iconClassName
              )}
            >
              <Icon className="h-6 w-6" />
            </div>
          </div>
          {progress !== undefined && (
            <div className="mt-4">
              <Progress value={progress} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
