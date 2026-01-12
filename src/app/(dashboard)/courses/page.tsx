'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Plus, Search, BookOpen, Filter } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CourseCard } from '@/components/dashboard/CourseCard'

async function fetchCourses() {
  const res = await fetch('/api/courses')
  if (!res.ok) throw new Error('Failed to fetch courses')
  return res.json()
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export default function CoursesPage() {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('recent')

  const { data, isLoading, error } = useQuery({
    queryKey: ['courses'],
    queryFn: fetchCourses,
  })

  const courses = data?.courses || []

  // Filter and sort courses
  let filteredCourses = courses.filter((course: any) =>
    course.title.toLowerCase().includes(search.toLowerCase()) ||
    course.description?.toLowerCase().includes(search.toLowerCase())
  )

  if (sortBy === 'recent') {
    filteredCourses.sort((a: any, b: any) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
  } else if (sortBy === 'progress') {
    filteredCourses.sort((a: any, b: any) => b.progress - a.progress)
  } else if (sortBy === 'alphabetical') {
    filteredCourses.sort((a: any, b: any) => a.title.localeCompare(b.title))
  }

  return (
    <div className="p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold">Your Courses</h1>
          <p className="text-muted-foreground mt-1">
            {courses.length} course{courses.length !== 1 ? 's' : ''} created
          </p>
        </div>
        <Link href="/courses/new">
          <Button variant="gradient" className="gap-2">
            <Plus className="h-4 w-4" />
            Create Course
          </Button>
        </Link>
      </motion.div>

      {/* Search and Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-4 mb-6"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Most Recent</SelectItem>
            <SelectItem value="progress">Progress</SelectItem>
            <SelectItem value="alphabetical">Alphabetical</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Course Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <Card className="p-8 text-center">
          <p className="text-destructive">Failed to load courses. Please try again.</p>
        </Card>
      ) : filteredCourses.length === 0 ? (
        <Card className="p-12 text-center">
          <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          {search ? (
            <>
              <h3 className="text-xl font-semibold mb-2">No courses found</h3>
              <p className="text-muted-foreground mb-4">
                No courses match your search "{search}"
              </p>
              <Button variant="outline" onClick={() => setSearch('')}>
                Clear Search
              </Button>
            </>
          ) : (
            <>
              <h3 className="text-xl font-semibold mb-2">Create your first course</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Transform any topic or text into an interactive, personalized learning experience powered by AI.
              </p>
              <Link href="/courses/new">
                <Button variant="gradient" size="lg" className="gap-2">
                  <Plus className="h-5 w-5" />
                  Create Course
                </Button>
              </Link>
            </>
          )}
        </Card>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {filteredCourses.map((course: any) => (
            <motion.div key={course.id} variants={itemVariants}>
              <CourseCard id={course.id} title={course.title} description={course.description} progress={course.progress || 0} totalNodes={course.totalNodes || 0} completedNodes={course.completedNodes || 0} lastAccessed={course.lastAccessed} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
