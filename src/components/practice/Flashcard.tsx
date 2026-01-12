'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCw, ThumbsUp, ThumbsDown, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface FlashcardProps {
  front: string
  back: string
  onRate: (difficulty: 'easy' | 'medium' | 'hard') => void
  className?: string
}

export function Flashcard({ front, back, onRate, className }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const [isExiting, setIsExiting] = useState(false)

  const handleFlip = () => {
    if (!isExiting) {
      setIsFlipped(!isFlipped)
    }
  }

  const handleRate = (difficulty: 'easy' | 'medium' | 'hard') => {
    setIsExiting(true)
    setTimeout(() => {
      onRate(difficulty)
      setIsFlipped(false)
      setIsExiting(false)
    }, 300)
  }

  return (
    <div className={cn('perspective-1000', className)}>
      <motion.div
        className="relative w-full aspect-[3/2] cursor-pointer"
        onClick={handleFlip}
        animate={{ scale: isExiting ? 0.8 : 1, opacity: isExiting ? 0 : 1 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          className="absolute inset-0 preserve-3d"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
        >
          {/* Front */}
          <div
            className={cn(
              'absolute inset-0 backface-hidden rounded-2xl',
              'bg-gradient-to-br from-primary/90 to-purple-600',
              'flex items-center justify-center p-8 text-center',
              'shadow-xl shadow-primary/20'
            )}
          >
            <div className="text-white">
              <p className="text-xs uppercase tracking-wider mb-4 opacity-70">
                Question
              </p>
              <h3 className="text-xl md:text-2xl font-semibold">{front}</h3>
              <p className="text-sm mt-6 opacity-70">Tap to reveal answer</p>
            </div>
          </div>

          {/* Back */}
          <div
            className={cn(
              'absolute inset-0 backface-hidden rounded-2xl',
              'bg-card border-2 border-primary/20',
              'flex flex-col items-center justify-center p-8',
              'shadow-xl rotate-y-180'
            )}
          >
            <div className="text-center flex-1 flex flex-col justify-center">
              <p className="text-xs uppercase tracking-wider mb-4 text-muted-foreground">
                Answer
              </p>
              <p className="text-lg md:text-xl">{back}</p>
            </div>

            {/* Rating buttons */}
            <div className="flex gap-3 mt-6" onClick={(e) => e.stopPropagation()}>
              <Button
                variant="outline"
                className="flex-col h-auto py-3 px-6 gap-1 hover:border-red-500 hover:text-red-500"
                onClick={() => handleRate('hard')}
              >
                <ThumbsDown className="h-5 w-5" />
                <span className="text-xs">Hard</span>
              </Button>
              <Button
                variant="outline"
                className="flex-col h-auto py-3 px-6 gap-1 hover:border-yellow-500 hover:text-yellow-500"
                onClick={() => handleRate('medium')}
              >
                <RotateCw className="h-5 w-5" />
                <span className="text-xs">Medium</span>
              </Button>
              <Button
                variant="outline"
                className="flex-col h-auto py-3 px-6 gap-1 hover:border-green-500 hover:text-green-500"
                onClick={() => handleRate('easy')}
              >
                <ThumbsUp className="h-5 w-5" />
                <span className="text-xs">Easy</span>
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

// CSS for 3D transforms (add to globals.css)
// .perspective-1000 { perspective: 1000px; }
// .preserve-3d { transform-style: preserve-3d; }
// .backface-hidden { backface-visibility: hidden; }
// .rotate-y-180 { transform: rotateY(180deg); }
