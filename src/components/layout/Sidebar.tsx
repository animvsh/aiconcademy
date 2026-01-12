'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Brain,
  Trophy,
  Settings,
  ChevronLeft,
  Plus,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useLearningStore } from '@/stores/learningStore'

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'My Courses',
    href: '/courses',
    icon: BookOpen,
  },
  {
    name: 'Practice',
    href: '/practice',
    icon: Brain,
  },
  {
    name: 'Profile',
    href: '/profile',
    icon: Trophy,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarOpen, setSidebarOpen } = useLearningStore()

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: sidebarOpen ? 280 : 80,
        }}
        className={cn(
          'fixed left-0 top-0 z-50 h-full bg-card border-r border-border flex flex-col',
          'lg:relative lg:z-0',
          !sidebarOpen && 'lg:flex hidden lg:block'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shadow-lg shadow-primary/20">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-bold text-lg gradient-text"
              >
                AIConcademy
              </motion.span>
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex"
          >
            <ChevronLeft
              className={cn(
                'h-4 w-4 transition-transform',
                !sidebarOpen && 'rotate-180'
              )}
            />
          </Button>
        </div>

        {/* Create Course Button */}
        <div className="p-4">
          <Link href="/courses/new">
            <Button
              className={cn(
                'w-full gap-2',
                sidebarOpen ? 'justify-start' : 'justify-center px-0'
              )}
              variant="gradient"
            >
              <Plus className="h-4 w-4" />
              {sidebarOpen && 'Create Course'}
            </Button>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link key={item.name} href={item.href}>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors relative',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    !sidebarOpen && 'justify-center'
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                    />
                  )}
                  <item.icon className="h-5 w-5 shrink-0" />
                  {sidebarOpen && (
                    <span className="font-medium">{item.name}</span>
                  )}
                </motion.div>
              </Link>
            )
          })}
        </nav>

        {/* User Stats Preview */}
        {sidebarOpen && (
          <div className="p-4 border-t border-border">
            <div className="bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center">
                  <span className="text-xs font-bold text-white">Lv</span>
                </div>
                <div>
                  <p className="text-sm font-semibold">Level 1</p>
                  <p className="text-xs text-muted-foreground">0 / 1000 XP</p>
                </div>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-purple-500 transition-all"
                  style={{ width: '0%' }}
                />
              </div>
            </div>
          </div>
        )}
      </motion.aside>
    </>
  )
}
