'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import {
  Plus,
  BookOpen,
  Target,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Clock,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ProgressRing } from '@/components/dashboard/ProgressRing'
import { StreakCounter } from '@/components/dashboard/StreakCounter'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { CourseCard } from '@/components/dashboard/CourseCard'
import { WeeklyChart } from '@/components/dashboard/WeeklyChart'
import { RecommendationCard } from '@/components/dashboard/RecommendationCard'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
}

async function fetchDashboardData() {
  const res = await fetch('/api/dashboard')
  if (!res.ok) throw new Error('Failed to fetch dashboard data')
  return res.json()
}

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardData,
    refetchInterval: 60000, // Refetch every minute
  })

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="text-center text-red-500">
          Failed to load dashboard data. Please try again.
        </div>
      </div>
    )
  }

  const {
    user,
    courses,
    recommendations,
    weeklyProgress,
    stats,
  } = data || {
    user: { name: 'Learner', xp: 0, level: 1, currentStreak: 0, dailyGoal: 10, dailyProgress: 0 },
    courses: [],
    recommendations: [],
    weeklyProgress: [],
    stats: { coursesCompleted: 0, lessonsCompleted: 0, totalXP: 0, masteryAvg: 0 },
  }

  const dailyProgressPercent = Math.min(
    (user.dailyProgress / user.dailyGoal) * 100,
    100
  )

  return (
    <motion.div
      className="p-6 lg:p-8 space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back, {user.name?.split(' ')[0] || 'Learner'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Keep up the great work. You&apos;re making amazing progress!
          </p>
        </div>
        <Link href="/courses/new">
          <Button variant="gradient" size="lg" className="gap-2">
            <Plus className="h-5 w-5" />
            Create New Course
          </Button>
        </Link>
      </motion.div>

      {/* Stats Overview */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Daily Progress"
          value={`${user.dailyProgress}/${user.dailyGoal}`}
          subtitle="lessons today"
          icon={Target}
          color="purple"
          progress={dailyProgressPercent}
        />
        <StatsCard
          title="Current Streak"
          value={user.currentStreak}
          subtitle="days"
          icon={TrendingUp}
          color="orange"
          showStreak
        />
        <StatsCard
          title="Total XP"
          value={user.xp.toLocaleString()}
          subtitle={`Level ${user.level}`}
          icon={Sparkles}
          color="blue"
        />
        <StatsCard
          title="Courses"
          value={stats.coursesCompleted}
          subtitle={`${courses.length} total`}
          icon={BookOpen}
          color="green"
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Daily Progress Ring & Streak */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">Daily Goal</h3>
                  <p className="text-sm text-muted-foreground">
                    {user.dailyProgress} of {user.dailyGoal} lessons
                  </p>
                </div>
                <ProgressRing
                  progress={dailyProgressPercent}
                  size={100}
                  strokeWidth={8}
                />
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">Current Streak</h3>
                  <p className="text-sm text-muted-foreground">
                    Keep it going!
                  </p>
                </div>
                <StreakCounter streak={user.currentStreak} />
              </div>
            </Card>
          </motion.div>

          {/* Weekly Progress Chart */}
          <motion.div variants={itemVariants}>
            <WeeklyChart data={weeklyProgress} />
          </motion.div>

          {/* Recent Courses */}
          <motion.div variants={itemVariants}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Your Courses</h2>
              <Link href="/courses">
                <Button variant="ghost" size="sm" className="gap-2">
                  View All <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            {courses.length === 0 ? (
              <Card className="p-8 text-center">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No courses yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first course to start learning!
                </p>
                <Link href="/courses/new">
                  <Button variant="gradient">Create Course</Button>
                </Link>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {courses.slice(0, 4).map((course: any) => (
                  <CourseCard key={course.id} id={course.id} title={course.title} description={course.description} progress={course.progress || 0} totalNodes={course.totalNodes || 0} completedNodes={course.completedNodes || 0} lastAccessed={course.lastAccessed} />
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Sidebar - 1 column */}
        <div className="space-y-6">
          {/* Recommendations */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Recommended for You
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recommendations.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Complete some lessons to get personalized recommendations!
                  </p>
                ) : (
                  recommendations.slice(0, 5).map((rec: any) => (
                    <RecommendationCard key={rec.nodeId} recommendation={rec} />
                  ))
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href="/practice" className="block">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <Target className="h-4 w-4" />
                    Practice Review
                  </Button>
                </Link>
                <Link href="/courses/new" className="block">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <Plus className="h-4 w-4" />
                    Create New Course
                  </Button>
                </Link>
                <Link href="/courses" className="block">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <BookOpen className="h-4 w-4" />
                    Browse Courses
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <Skeleton className="h-9 w-64 mb-2" />
          <Skeleton className="h-5 w-96" />
        </div>
        <Skeleton className="h-11 w-44" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-36" />
            <Skeleton className="h-36" />
          </div>
          <Skeleton className="h-64" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-48" />
        </div>
      </div>
    </div>
  )
}
