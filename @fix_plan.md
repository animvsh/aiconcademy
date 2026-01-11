# AIConcademy Build Plan

## Phase 1: Project Foundation (HIGH PRIORITY)
- [ ] Initialize Next.js 14 with TypeScript and Tailwind
- [ ] Install and configure Shadcn/ui components
- [ ] Set up Prisma with SQLite database
- [ ] Create complete database schema from PRD
- [ ] Set up project structure (src/app, components, lib)
- [ ] Create global styles with design tokens

## Phase 2: Core Layout & Navigation
- [ ] Create main layout with sidebar navigation
- [ ] Build responsive navbar with user menu
- [ ] Implement dark/light theme toggle with next-themes
- [ ] Create reusable page containers
- [ ] Add loading skeletons

## Phase 3: Authentication
- [ ] Set up NextAuth.js with credentials provider
- [ ] Create beautiful login page
- [ ] Create registration page
- [ ] Add session management
- [ ] Protect dashboard routes with middleware

## Phase 4: Dashboard
- [ ] Build dashboard page with stats overview
- [ ] Create animated progress ring component
- [ ] Build streak counter with fire animation
- [ ] Add recent courses grid with cards
- [ ] Create recommendations section
- [ ] Build weekly progress chart

## Phase 5: Course Creation
- [ ] Build multi-step course creation wizard
- [ ] Create text input with rich formatting
- [ ] Add file upload zone (drag & drop)
- [ ] Create course settings panel
- [ ] Implement OpenAI concept extraction
- [ ] Generate skill graph structure from concepts
- [ ] Generate lesson content for each node
- [ ] Generate quizzes and exercises
- [ ] Show real-time generation progress
- [ ] Save course to database

## Phase 6: Skill Graph Visualization
- [ ] Create interactive graph component with reactflow
- [ ] Implement node rendering with status colors
- [ ] Add edge rendering for prerequisites
- [ ] Enable zoom and pan functionality
- [ ] Show progress overlay on nodes
- [ ] Add click handlers to navigate to lessons

## Phase 7: Learning Experience
- [ ] Create lesson viewer page
- [ ] Build content renderer (markdown with syntax highlighting)
- [ ] Add inline quiz functionality
- [ ] Create progress tracking
- [ ] Build "mark complete" functionality
- [ ] Update mastery scores on completion

## Phase 8: Practice & Review
- [ ] Create flashcard component with 3D flip animation
- [ ] Build quiz interface (multiple question types)
- [ ] Implement spaced repetition algorithm
- [ ] Create practice session flow
- [ ] Add XP and points system
- [ ] Build session summary screen

## Phase 9: Profile & Stats
- [ ] Create profile page
- [ ] Build skill radar chart
- [ ] Add learning history timeline
- [ ] Create achievements/badges system
- [ ] Build settings panel

## Phase 10: Polish & Testing
- [ ] Add all animations with Framer Motion
- [ ] Implement error boundaries
- [ ] Add toast notifications
- [ ] Create 404 and error pages
- [ ] Write Playwright E2E tests
- [ ] Run and fix all tests

## Completed
- [x] Project specification created (PRD.md)
- [x] PROMPT.md configured for Ralph

## Definition of Done Checklist
- [ ] User can register and login
- [ ] Dashboard shows stats, streak, recommendations
- [ ] User can create course from text/topic
- [ ] AI generates skill graph with 10+ nodes
- [ ] Skill graph is interactive and beautiful
- [ ] User can complete lessons and quizzes
- [ ] Mastery scores update based on performance
- [ ] Recommendations adapt to user progress
- [ ] Practice mode works with flashcards
- [ ] All animations are smooth
- [ ] Dark/light mode works
- [ ] Mobile responsive
- [ ] E2E tests pass

## Notes
- OpenAI API key is in .env file
- Use purple (#7c3aed) as primary brand color
- Refer to specs/PRD.md for detailed specifications
- DO NOT use placeholder data - real AI generation required
