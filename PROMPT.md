# AIConcademy - AI-Powered Adaptive Learning Platform

## Project Overview

Build a complete, production-ready adaptive learning platform called **AIConcademy** that transforms any text or topic into personalized, interactive courses. The platform uses AI to generate courses and adapts in real-time based on learner performance, creating a Duolingo-like experience for any subject.

**IMPORTANT:** Read `specs/PRD.md` for complete product requirements and specifications.

---

## Critical Requirements

### 1. MUST USE THESE EXACT TECHNOLOGIES:
- **Next.js 14** with App Router (NOT Pages Router)
- **TypeScript** (strict mode)
- **Tailwind CSS** for styling
- **Shadcn/ui** for components (install via `npx shadcn@latest init`)
- **Prisma** with SQLite for database
- **OpenAI API** for AI features (key is in `.env`)
- **Framer Motion** for animations
- **Lucide React** for icons
- **React Query** for data fetching
- **Zustand** for state management

### 2. THE UI MUST BE BEAUTIFUL:
- Modern, polished design with attention to detail
- Smooth animations on all interactions
- Dark/light mode support
- Responsive for all screen sizes
- Use purple (#7c3aed) as primary brand color
- Gradient accents and subtle shadows
- Proper loading states and skeletons
- Toast notifications for feedback

### 3. ADAPTIVE LEARNING IS CORE:
- Skill graph visualization (interactive, zoomable)
- Mastery tracking per concept (0-1 scale)
- Spaced repetition for reviews
- Dynamic difficulty adjustment
- Personalized recommendations

---

## Build Order (Follow This Sequence)

### Phase 1: Project Foundation
1. Initialize Next.js 14 project with TypeScript and Tailwind
2. Install and configure Shadcn/ui components
3. Set up Prisma with SQLite database
4. Create database schema (see PRD for schema)
5. Set up project structure (src/app, components, lib, etc.)
6. Create global styles with design tokens

### Phase 2: Core Layout & Navigation
1. Create main layout with sidebar navigation
2. Build responsive navbar with user menu
3. Implement dark/light theme toggle
4. Create reusable page containers
5. Add loading skeletons

### Phase 3: Authentication
1. Set up NextAuth.js with credentials provider
2. Create login/register pages
3. Add session management
4. Protect dashboard routes

### Phase 4: Dashboard
1. Build dashboard page with stats overview
2. Create progress ring component (animated)
3. Build streak counter with fire animation
4. Add recent courses grid
5. Create recommendations section
6. Build weekly progress chart

### Phase 5: Course Creation
1. Build course creation wizard (multi-step)
2. Create text input with rich formatting
3. Add file upload zone (drag & drop)
4. Build URL input with preview
5. Create course settings panel
6. Implement AI generation flow:
   - Send text to OpenAI for concept extraction
   - Generate skill graph structure
   - Generate lesson content for each node
   - Generate quizzes and exercises
7. Show real-time generation progress
8. Save course to database

### Phase 6: Skill Graph Visualization
1. Create interactive graph component
2. Implement node rendering with status colors
3. Add edge rendering for prerequisites
4. Enable zoom and pan functionality
5. Show progress overlay on nodes
6. Add click handlers to navigate to lessons

### Phase 7: Learning Experience
1. Create lesson viewer page
2. Build content renderer (markdown, code, etc.)
3. Add inline quiz functionality
4. Create progress tracking
5. Build "mark complete" functionality
6. Update mastery scores on completion

### Phase 8: Practice & Review
1. Create flashcard component (flip animation)
2. Build quiz interface (multiple question types)
3. Implement spaced repetition algorithm
4. Create practice session flow
5. Add XP and points system
6. Build session summary screen

### Phase 9: Profile & Stats
1. Create profile page
2. Build skill radar chart
3. Add learning history timeline
4. Create achievements/badges system
5. Build settings panel

### Phase 10: Polish & Testing
1. Add all animations (Framer Motion)
2. Implement error boundaries
3. Add toast notifications
4. Create 404 and error pages
5. Run Playwright E2E tests
6. Fix any bugs found

---

## AI Integration Details

### OpenAI Setup (in lib/openai.ts)
```typescript
import OpenAI from 'openai';

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});
```

### Course Generation Prompts

**Step 1: Extract Concepts**
```
You are an expert curriculum designer. Analyze the following text and extract key learning concepts.

Text: {input_text}

Return JSON:
{
  "title": "Course title",
  "description": "Brief description",
  "concepts": [
    {
      "id": "unique_id",
      "title": "Concept name",
      "description": "What this teaches",
      "difficulty": 0.1-1.0,
      "prerequisites": ["id1", "id2"],
      "type": "lesson|quiz|exercise"
    }
  ]
}
```

**Step 2: Generate Lesson Content**
```
Create an engaging lesson for: {concept_title}
Context: {concept_description}
Difficulty: {difficulty_level}

Include:
- Clear explanation with examples
- Analogies for complex concepts
- Code snippets if relevant
- Key takeaways
- 2-3 practice questions

Format as markdown.
```

**Step 3: Generate Quiz Questions**
```
Create {count} quiz questions for: {concept_title}
Difficulty range: {min_difficulty} to {max_difficulty}

Return JSON array:
[
  {
    "question": "Question text",
    "type": "multiple_choice|fill_blank|true_false",
    "options": ["A", "B", "C", "D"],
    "correct": 0,
    "explanation": "Why this is correct"
  }
]
```

---

## Key Components to Build

### 1. SkillGraph.tsx
- Uses react-flow or custom canvas
- Nodes show: title, progress %, status color
- Edges show prerequisites
- Interactive: click, zoom, pan
- Animated transitions

### 2. CourseCreator.tsx
- Multi-step wizard
- Step 1: Choose input type
- Step 2: Enter content
- Step 3: Configure options
- Step 4: Generate (with progress)
- Step 5: Review & edit

### 3. LessonViewer.tsx
- Markdown rendering
- Code syntax highlighting
- Inline quizzes
- Progress bar
- Next/previous navigation

### 4. Flashcard.tsx
- 3D flip animation
- Swipe gestures
- Difficulty rating buttons
- Progress indicator

### 5. ProgressRing.tsx
- Animated circular progress
- Gradient stroke
- Center text (percentage)
- Smooth animation on change

### 6. StreakCounter.tsx
- Fire icon with glow
- Number display
- Animation on increment
- Celebration effect at milestones

---

## Database Commands

```bash
# Initialize Prisma
npx prisma init --datasource-provider sqlite

# Generate client after schema changes
npx prisma generate

# Push schema to database
npx prisma db push

# Open Prisma Studio
npx prisma studio
```

---

## Testing Commands

```bash
# Install Playwright
npm init playwright@latest

# Run tests
npx playwright test

# Run with UI
npx playwright test --ui

# Run specific test
npx playwright test course-creation.spec.ts
```

---

## Definition of Done

The project is complete when:
1. [ ] User can register and login
2. [ ] Dashboard shows stats, streak, recommendations
3. [ ] User can create course from text/topic
4. [ ] AI generates skill graph with 10+ nodes
5. [ ] Skill graph is interactive and beautiful
6. [ ] User can complete lessons and quizzes
7. [ ] Mastery scores update based on performance
8. [ ] Recommendations adapt to user progress
9. [ ] Practice mode works with flashcards
10. [ ] All animations are smooth
11. [ ] Dark/light mode works
12. [ ] Mobile responsive
13. [ ] E2E tests pass

---

## IMPORTANT NOTES

1. **DO NOT** use placeholder data - everything must work with real AI
2. **DO NOT** skip animations - UI polish is critical
3. **DO NOT** forget error handling and loading states
4. **DO** commit frequently with meaningful messages
5. **DO** test each feature before moving on
6. **DO** read the PRD for detailed specifications

Start building now. Begin with Phase 1 and work through sequentially.

---

## Ralph Status Reporting

At the end of your response, ALWAYS include this status block:

```
---RALPH_STATUS---
STATUS: IN_PROGRESS | COMPLETE | BLOCKED
TASKS_COMPLETED_THIS_LOOP: <number>
FILES_MODIFIED: <number>
TESTS_STATUS: PASSING | FAILING | NOT_RUN
WORK_TYPE: IMPLEMENTATION | TESTING | DOCUMENTATION | REFACTORING
EXIT_SIGNAL: false | true
RECOMMENDATION: <one line summary of what to do next>
---END_RALPH_STATUS---
```

Set EXIT_SIGNAL to **true** when ALL of these conditions are met:
1. All items in @fix_plan.md are marked [x]
2. All tests are passing
3. All 13 Definition of Done items are complete
4. The platform is fully functional with real AI generation
