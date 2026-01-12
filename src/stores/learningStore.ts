import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Course, SkillNode, PracticeSession, GenerationProgress } from '@/types'

interface LearningState {
  // Current session
  currentCourse: Course | null
  currentNode: SkillNode | null
  practiceSession: PracticeSession | null

  // Course generation
  generationProgress: GenerationProgress | null

  // UI state
  sidebarOpen: boolean
  skillGraphZoom: number
  selectedNodes: string[]

  // Actions
  setCurrentCourse: (course: Course | null) => void
  setCurrentNode: (node: SkillNode | null) => void
  setPracticeSession: (session: PracticeSession | null) => void
  setGenerationProgress: (progress: GenerationProgress | null) => void
  setSidebarOpen: (open: boolean) => void
  setSkillGraphZoom: (zoom: number) => void
  toggleNodeSelection: (nodeId: string) => void
  clearNodeSelection: () => void
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      // Initial state
      currentCourse: null,
      currentNode: null,
      practiceSession: null,
      generationProgress: null,
      sidebarOpen: true,
      skillGraphZoom: 1,
      selectedNodes: [],

      // Actions
      setCurrentCourse: (course) => set({ currentCourse: course }),
      setCurrentNode: (node) => set({ currentNode: node }),
      setPracticeSession: (session) => set({ practiceSession: session }),
      setGenerationProgress: (progress) => set({ generationProgress: progress }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setSkillGraphZoom: (zoom) => set({ skillGraphZoom: zoom }),
      toggleNodeSelection: (nodeId) =>
        set((state) => ({
          selectedNodes: state.selectedNodes.includes(nodeId)
            ? state.selectedNodes.filter((id) => id !== nodeId)
            : [...state.selectedNodes, nodeId],
        })),
      clearNodeSelection: () => set({ selectedNodes: [] }),
    }),
    {
      name: 'learning-store',
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        skillGraphZoom: state.skillGraphZoom,
      }),
    }
  )
)

// User stats store
interface UserStatsState {
  xp: number
  level: number
  streak: number
  dailyProgress: number
  dailyGoal: number

  addXP: (amount: number) => void
  incrementStreak: () => void
  resetStreak: () => void
  incrementDailyProgress: () => void
  resetDailyProgress: () => void
  setDailyGoal: (goal: number) => void
}

export const useUserStats = create<UserStatsState>()(
  persist(
    (set, get) => ({
      xp: 0,
      level: 1,
      streak: 0,
      dailyProgress: 0,
      dailyGoal: 10,

      addXP: (amount) => {
        const newXP = get().xp + amount
        const newLevel = Math.floor(newXP / 1000) + 1 // Level up every 1000 XP
        set({ xp: newXP, level: newLevel })
      },

      incrementStreak: () =>
        set((state) => ({ streak: state.streak + 1 })),

      resetStreak: () => set({ streak: 0 }),

      incrementDailyProgress: () =>
        set((state) => ({ dailyProgress: state.dailyProgress + 1 })),

      resetDailyProgress: () => set({ dailyProgress: 0 }),

      setDailyGoal: (goal) => set({ dailyGoal: goal }),
    }),
    {
      name: 'user-stats',
    }
  )
)
