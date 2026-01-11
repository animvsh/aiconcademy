# AIConcademy - Product Requirements Document

## Executive Summary

AIConcademy is an AI-powered adaptive learning platform that transforms any text or topic into a personalized, interactive course. Unlike traditional static courses, AIConcademy uses a dynamic skill graph architecture that adapts in real-time to learner performance, creating a truly personalized learning experience similar to Duolingo but applicable to any subject matter.

---

## 1. Product Vision

### 1.1 Problem Statement
Traditional online courses are static and one-size-fits-all. Learners either:
- Get bored because content is too easy
- Get frustrated because content is too hard
- Waste time on concepts they already understand
- Miss foundational concepts that create knowledge gaps

### 1.2 Solution
AIConcademy creates adaptive, AI-generated courses that:
- Dynamically assess learner skill levels
- Generate content tailored to individual knowledge gaps
- Create interconnected skill graphs that adapt based on performance
- Provide intelligent practice recommendations
- Track mastery across concepts with spaced repetition

### 1.3 Target Users
- Self-learners wanting to master new subjects
- Students supplementing their education
- Professionals upskilling in new areas
- Educators creating adaptive content for students

---

## 2. Core Features

### 2.1 Course Generation Engine

#### 2.1.1 Text-to-Course Transformation
- **Input Methods:**
  - Paste text/documents (PDF, DOCX, TXT, MD)
  - Enter a topic/subject name
  - Provide URLs to learn from
  - Upload existing course materials

- **AI Processing:**
  - Uses OpenAI GPT-4 for content analysis
  - Extracts key concepts and relationships
  - Generates skill dependency graph
  - Creates lessons, quizzes, and exercises
  - Produces difficulty-graded content

#### 2.1.2 Skill Graph Architecture
```
                    [Advanced Topic C]
                         /     \
                        /       \
           [Intermediate A]   [Intermediate B]
                  \              /
                   \            /
                    [Foundation 1]
                         |
                    [Prerequisites]
```

- **Node Types:**
  - Concept nodes (knowledge units)
  - Practice nodes (exercises)
  - Assessment nodes (quizzes/tests)
  - Milestone nodes (achievements)

- **Edge Types:**
  - Prerequisites (must complete before)
  - Recommendations (suggested order)
  - Related (cross-references)

#### 2.1.3 Content Types Generated
- **Lessons:** Rich text with examples, diagrams, code snippets
- **Flashcards:** Spaced repetition cards for memorization
- **Quizzes:** Multiple choice, fill-in-blank, matching
- **Exercises:** Hands-on practice problems
- **Projects:** Capstone activities combining concepts
- **Summaries:** Key takeaways and cheat sheets

### 2.2 Adaptive Learning Engine

#### 2.2.1 Skill Assessment
- **Initial Placement:**
  - Optional diagnostic test
  - Self-assessment survey
  - Prior knowledge inference

- **Continuous Assessment:**
  - Performance tracking on each activity
  - Time-to-completion analysis
  - Error pattern recognition
  - Confidence indicators

#### 2.2.2 Mastery Model
```javascript
{
  "concept_id": "algebra_101",
  "mastery_level": 0.75,  // 0-1 scale
  "confidence": 0.85,
  "last_practiced": "2024-01-15",
  "practice_count": 12,
  "decay_rate": 0.05,
  "next_review": "2024-01-18"
}
```

- **Mastery Levels:**
  - 0.0-0.2: Novice (needs introduction)
  - 0.2-0.4: Beginner (needs guided practice)
  - 0.4-0.6: Intermediate (needs reinforcement)
  - 0.6-0.8: Proficient (needs challenge)
  - 0.8-1.0: Expert (needs maintenance)

#### 2.2.3 Adaptive Recommendations
- **Next Best Action Algorithm:**
  1. Check for decayed skills needing review
  2. Identify unlocked concepts with prerequisites met
  3. Calculate optimal difficulty zone (ZPD)
  4. Recommend activities matching current state
  5. Balance review vs. new content

### 2.3 User Interface

#### 2.3.1 Design System
- **Framework:** Next.js 14 with App Router
- **Styling:** Tailwind CSS with custom design tokens
- **Components:** Shadcn/ui for polished, accessible components
- **Animations:** Framer Motion for smooth transitions
- **Icons:** Lucide icons
- **Theme:** Dark/Light mode with system preference detection

#### 2.3.2 Key Screens

**1. Dashboard (Home)**
- Daily goal progress ring
- Streak counter with fire animation
- Recommended next activities
- Recent courses grid
- Skill graph visualization
- Weekly progress chart

**2. Course Creator**
- Step-by-step wizard interface
- Text input with rich editor
- File upload zone (drag & drop)
- URL input with preview
- Course settings (difficulty, length, style)
- AI generation progress with live updates

**3. Course View**
- Interactive skill graph (zoomable, draggable)
- Progress overlay on nodes
- Lesson content panel
- Quick navigation sidebar
- Breadcrumb trail

**4. Learning Mode**
- Distraction-free lesson view
- Code syntax highlighting
- Interactive examples
- Inline quizzes
- Progress bar
- Bookmark/notes functionality

**5. Practice Mode**
- Flashcard interface (swipe/flip)
- Quiz interface (multiple types)
- Exercise sandbox
- Immediate feedback
- Streak/combo system
- XP/points display

**6. Profile & Stats**
- Overall progress visualization
- Skill radar chart
- Learning history timeline
- Achievements/badges
- Settings panel

#### 2.3.3 UI/UX Principles
- **Gamification:** Points, streaks, badges, leaderboards
- **Microinteractions:** Satisfying feedback on actions
- **Progressive Disclosure:** Don't overwhelm, reveal gradually
- **Mobile-First:** Responsive design for all devices
- **Accessibility:** WCAG 2.1 AA compliant

### 2.4 Data Persistence

#### 2.4.1 Database Schema (PostgreSQL/Prisma)

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  avatar        String?
  createdAt     DateTime  @default(now())
  courses       Course[]
  progress      Progress[]
  skillMastery  SkillMastery[]
  settings      UserSettings?
}

model Course {
  id            String    @id @default(cuid())
  title         String
  description   String?
  sourceText    String?   @db.Text
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  nodes         SkillNode[]
  isPublic      Boolean   @default(false)
}

model SkillNode {
  id            String    @id @default(cuid())
  courseId      String
  course        Course    @relation(fields: [courseId], references: [id])
  title         String
  description   String?
  content       Json      // Lesson content, questions, etc.
  nodeType      NodeType
  difficulty    Float     @default(0.5)
  position      Json      // {x, y} for graph visualization
  prerequisites SkillNode[] @relation("Prerequisites")
  dependents    SkillNode[] @relation("Prerequisites")
  progress      Progress[]
}

model Progress {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  nodeId        String
  node          SkillNode @relation(fields: [nodeId], references: [id])
  completed     Boolean   @default(false)
  score         Float?
  attempts      Int       @default(0)
  lastAttempt   DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model SkillMastery {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  conceptId     String
  masteryLevel  Float     @default(0)
  confidence    Float     @default(0)
  practiceCount Int       @default(0)
  lastPracticed DateTime?
  nextReview    DateTime?
}

enum NodeType {
  LESSON
  QUIZ
  EXERCISE
  FLASHCARD
  PROJECT
  MILESTONE
}
```

---

## 3. Technical Architecture

### 3.1 Tech Stack
- **Frontend:** Next.js 14, React 18, TypeScript
- **Styling:** Tailwind CSS, Shadcn/ui, Framer Motion
- **State:** Zustand for client state, React Query for server state
- **Backend:** Next.js API Routes, Server Actions
- **Database:** SQLite (dev) / PostgreSQL (prod) with Prisma
- **AI:** OpenAI GPT-4 API
- **Auth:** NextAuth.js with multiple providers
- **Deployment:** Vercel

### 3.2 API Endpoints

```
POST   /api/courses              - Create new course
GET    /api/courses              - List user courses
GET    /api/courses/:id          - Get course details
DELETE /api/courses/:id          - Delete course
POST   /api/courses/:id/generate - Trigger AI generation

GET    /api/nodes/:id            - Get node content
POST   /api/nodes/:id/complete   - Mark node complete
POST   /api/nodes/:id/attempt    - Record quiz attempt

GET    /api/progress             - Get user progress
GET    /api/recommendations      - Get adaptive recommendations
GET    /api/stats                - Get user statistics
```

### 3.3 AI Integration

#### 3.3.1 Course Generation Pipeline
```
Input Text → Chunking → Concept Extraction →
Graph Generation → Content Generation →
Question Generation → Difficulty Calibration
```

#### 3.3.2 OpenAI Prompts

**Concept Extraction:**
```
Analyze the following text and extract key concepts that should be learned.
Return as JSON with: concepts, relationships, prerequisites, difficulty.
```

**Lesson Generation:**
```
Create an engaging lesson for the concept: {concept}
Include: explanation, examples, analogies, key takeaways.
Target audience: {skill_level}
```

**Quiz Generation:**
```
Create {n} questions for the concept: {concept}
Include: multiple choice, fill-in-blank, true/false.
Vary difficulty from {min} to {max}.
```

---

## 4. User Flows

### 4.1 Course Creation Flow
1. User clicks "Create Course"
2. Chooses input method (text/topic/file/URL)
3. Provides source material
4. Configures options (difficulty, length, style)
5. AI generates course (shows progress)
6. User reviews and edits skill graph
7. Course is ready to learn

### 4.2 Learning Flow
1. User opens course
2. System shows skill graph with progress
3. User clicks recommended node (or chooses own)
4. Completes lesson/quiz/exercise
5. System updates mastery and recommendations
6. User continues or takes break
7. Spaced repetition reminds for review

### 4.3 Practice Flow
1. User clicks "Practice"
2. System selects optimal review items
3. User completes flashcards/quizzes
4. Immediate feedback on each item
5. Session summary with XP gained
6. Streak updated

---

## 5. Non-Functional Requirements

### 5.1 Performance
- Page load < 2 seconds
- AI generation < 60 seconds for average course
- Smooth 60fps animations
- Optimistic UI updates

### 5.2 Scalability
- Support 10,000+ concurrent users
- Handle courses with 500+ nodes
- Efficient graph rendering

### 5.3 Security
- Secure API key storage
- User data encryption
- CSRF/XSS protection
- Rate limiting

### 5.4 Accessibility
- Keyboard navigation
- Screen reader support
- Color contrast compliance
- Focus indicators

---

## 6. Success Metrics

- **Engagement:** Daily active users, session length
- **Completion:** Course completion rate
- **Retention:** 7-day, 30-day return rate
- **Learning:** Skill mastery improvement
- **Satisfaction:** NPS score, feedback ratings

---

## 7. Implementation Phases

### Phase 1: Foundation (MVP)
- [ ] Project setup (Next.js, Tailwind, Shadcn)
- [ ] Database schema and Prisma setup
- [ ] Authentication with NextAuth
- [ ] Basic dashboard UI
- [ ] Course creation form
- [ ] OpenAI integration for basic generation
- [ ] Simple skill graph visualization
- [ ] Lesson viewer
- [ ] Basic quiz functionality

### Phase 2: Adaptive Engine
- [ ] Mastery tracking system
- [ ] Spaced repetition algorithm
- [ ] Adaptive recommendations
- [ ] Progress analytics
- [ ] Review scheduling

### Phase 3: Polish & Gamification
- [ ] XP and leveling system
- [ ] Achievements/badges
- [ ] Streak tracking
- [ ] Animations and microinteractions
- [ ] Mobile responsiveness
- [ ] Dark/light theme

### Phase 4: Advanced Features
- [ ] Course sharing/publishing
- [ ] Collaborative learning
- [ ] Custom AI models
- [ ] Import/export functionality
- [ ] API for third-party integration

---

## 8. File Structure

```
aiconcademy/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/
│   │   │   ├── page.tsx           # Dashboard
│   │   │   ├── courses/
│   │   │   │   ├── page.tsx       # Course list
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx   # Create course
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx   # Course view
│   │   │   │       └── learn/
│   │   │   │           └── [nodeId]/
│   │   │   │               └── page.tsx
│   │   │   ├── practice/
│   │   │   │   └── page.tsx
│   │   │   └── profile/
│   │   │       └── page.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── courses/
│   │   │   ├── nodes/
│   │   │   ├── progress/
│   │   │   └── ai/
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                    # Shadcn components
│   │   ├── course/
│   │   │   ├── CourseCard.tsx
│   │   │   ├── CourseCreator.tsx
│   │   │   ├── SkillGraph.tsx
│   │   │   └── LessonViewer.tsx
│   │   ├── practice/
│   │   │   ├── Flashcard.tsx
│   │   │   ├── Quiz.tsx
│   │   │   └── Exercise.tsx
│   │   ├── dashboard/
│   │   │   ├── ProgressRing.tsx
│   │   │   ├── StreakCounter.tsx
│   │   │   └── StatsChart.tsx
│   │   └── layout/
│   │       ├── Navbar.tsx
│   │       ├── Sidebar.tsx
│   │       └── Footer.tsx
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── openai.ts
│   │   ├── auth.ts
│   │   ├── adaptive.ts           # Mastery/recommendation logic
│   │   └── utils.ts
│   ├── hooks/
│   │   ├── useCourse.ts
│   │   ├── useProgress.ts
│   │   └── useMastery.ts
│   ├── stores/
│   │   └── learningStore.ts
│   └── types/
│       └── index.ts
├── prisma/
│   └── schema.prisma
├── public/
│   └── images/
├── .env.local
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

---

## 9. Design Specifications

### 9.1 Color Palette
```css
/* Light Theme */
--background: 0 0% 100%;
--foreground: 222.2 84% 4.9%;
--primary: 262.1 83.3% 57.8%;      /* Purple - brand color */
--primary-foreground: 210 40% 98%;
--secondary: 210 40% 96.1%;
--accent: 142.1 76.2% 36.3%;       /* Green - success/progress */
--muted: 210 40% 96.1%;
--destructive: 0 84.2% 60.2%;

/* Dark Theme */
--background: 222.2 84% 4.9%;
--foreground: 210 40% 98%;
--primary: 263.4 70% 50.4%;
--secondary: 217.2 32.6% 17.5%;
```

### 9.2 Typography
- **Headings:** Inter (bold, clean, modern)
- **Body:** Inter (readable, professional)
- **Code:** JetBrains Mono (monospace)

### 9.3 Spacing Scale
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px

### 9.4 Border Radius
- sm: 4px, md: 8px, lg: 12px, xl: 16px, full: 9999px

### 9.5 Shadows
```css
--shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
--shadow-md: 0 4px 6px rgba(0,0,0,0.1);
--shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
--shadow-glow: 0 0 20px rgba(124,58,237,0.3);
```

---

## 10. Testing Requirements

### 10.1 Unit Tests
- Component rendering tests
- Utility function tests
- Hook behavior tests

### 10.2 Integration Tests
- API endpoint tests
- Database operations
- AI generation pipeline

### 10.3 E2E Tests (Playwright)
- User registration/login flow
- Course creation flow
- Learning flow
- Practice session flow
- Progress tracking

### 10.4 Test Scenarios
```typescript
// Example E2E tests
test('user can create a course from text', async ({ page }) => {
  await page.goto('/courses/new');
  await page.fill('[data-testid="course-title"]', 'JavaScript Basics');
  await page.fill('[data-testid="source-text"]', 'JavaScript is...');
  await page.click('[data-testid="generate-btn"]');
  await expect(page.locator('[data-testid="skill-graph"]')).toBeVisible();
});

test('user can complete a lesson', async ({ page }) => {
  await page.goto('/courses/1/learn/node-1');
  await page.click('[data-testid="mark-complete"]');
  await expect(page.locator('[data-testid="progress"]')).toContainText('1/10');
});

test('adaptive system recommends next activity', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.locator('[data-testid="recommended"]')).toBeVisible();
});
```

---

## Appendix A: Competitive Analysis

| Feature | AIConcademy | Duolingo | Coursera | Khan Academy |
|---------|-------------|----------|----------|--------------|
| AI-generated content | ✅ | ❌ | ❌ | ❌ |
| Adaptive skill graph | ✅ | Partial | ❌ | Partial |
| Any subject | ✅ | Limited | ✅ | ✅ |
| Custom content | ✅ | ❌ | ❌ | ❌ |
| Gamification | ✅ | ✅ | ❌ | Partial |
| Spaced repetition | ✅ | ✅ | ❌ | ❌ |

---

## Appendix B: Glossary

- **Skill Graph:** Network of interconnected concepts showing dependencies
- **Mastery Level:** Numerical measure (0-1) of proficiency in a concept
- **ZPD (Zone of Proximal Development):** Optimal difficulty range for learning
- **Spaced Repetition:** Review scheduling based on forgetting curve
- **Node:** Individual learning unit in the skill graph

---

*Document Version: 1.0*
*Last Updated: January 2024*
*Author: AIConcademy Team*
