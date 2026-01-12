# AIConcademy Build Plan

## Phase 1: Project Foundation (HIGH PRIORITY)
- [x] Initialize Next.js 14 with TypeScript and Tailwind
- [x] Install and configure Shadcn/ui components
- [x] Set up Prisma with SQLite database
- [x] Create complete database schema from PRD
- [x] Set up project structure (src/app, components, lib)
- [x] Create global styles with design tokens

## Phase 2: Core Layout & Navigation
- [x] Create main layout with sidebar navigation
- [x] Build responsive navbar with user menu
- [x] Implement dark/light theme toggle with next-themes
- [x] Create reusable page containers
- [x] Add loading skeletons

## Phase 3: Authentication
- [x] Set up NextAuth.js with credentials provider
- [x] Create beautiful login page
- [x] Create registration page
- [x] Add session management
- [x] Protect dashboard routes with middleware

## Phase 4: Dashboard
- [x] Build dashboard page with stats overview
- [x] Create animated progress ring component
- [x] Build streak counter with fire animation
- [x] Add recent courses grid with cards
- [x] Create recommendations section
- [x] Build weekly progress chart

## Phase 5: Course Creation
- [x] Build multi-step course creation wizard
- [x] Create text input with rich formatting
- [x] Add file upload zone (drag & drop)
- [x] Create course settings panel
- [x] Implement OpenAI concept extraction
- [x] Generate skill graph structure from concepts
- [x] Generate lesson content for each node
- [x] Generate quizzes and exercises
- [x] Show real-time generation progress
- [x] Save course to database

## Phase 6: Skill Graph Visualization
- [x] Create interactive graph component with reactflow
- [x] Implement node rendering with status colors
- [x] Add edge rendering for prerequisites
- [x] Enable zoom and pan functionality
- [x] Show progress overlay on nodes
- [x] Add click handlers to navigate to lessons

## Phase 7: Learning Experience
- [x] Create lesson viewer page
- [x] Build content renderer (markdown with syntax highlighting)
- [x] Add inline quiz functionality
- [x] Create progress tracking
- [x] Build "mark complete" functionality
- [x] Update mastery scores on completion

## Phase 8: Practice & Review
- [x] Create flashcard component with 3D flip animation
- [x] Build quiz interface (multiple question types)
- [x] Implement spaced repetition algorithm
- [x] Create practice session flow
- [x] Add XP and points system
- [x] Build session summary screen

## Phase 9: Profile & Stats
- [x] Create profile page
- [x] Build skill radar chart
- [x] Add learning history timeline
- [x] Create achievements/badges system
- [x] Build settings panel

## Phase 10: Polish & Testing
- [x] Add all animations with Framer Motion
- [x] Implement error boundaries
- [x] Add toast notifications
- [x] Create 404 and error pages
- [ ] Write Playwright E2E tests
- [ ] Run and fix all tests

## Completed
- [x] Project specification created (PRD.md)
- [x] PROMPT.md configured for Ralph

## Definition of Done Checklist
- [x] User can register and login
- [x] Dashboard shows stats, streak, recommendations
- [x] User can create course from text/topic
- [x] AI generates skill graph with 10+ nodes
- [x] Skill graph is interactive and beautiful
- [x] User can complete lessons and quizzes
- [x] Mastery scores update based on performance
- [x] Recommendations adapt to user progress
- [x] Practice mode works with flashcards
- [x] All animations are smooth
- [x] Dark/light mode works
- [x] Mobile responsive
- [ ] E2E tests pass

## Notes
- OpenAI API key is in .env file
- Use purple (#7c3aed) as primary brand color
- Refer to specs/PRD.md for detailed specifications
- DO NOT use placeholder data - real AI generation required
