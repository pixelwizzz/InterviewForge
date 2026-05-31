InterviewForge — Implementation Plan
The Operating System for Technical Interview Preparation. A full-stack React (Vite) + InsForge application with spaced repetition, markdown notes, question tracking, mock interview journaling, and analytics.

Project Summary
InterviewForge unifies interview preparation into one platform. Users organize topics into categories, take markdown notes, track solved questions, receive spaced-repetition revision schedules, log mock interviews, and monitor readiness through analytics.

Backend: InsForge (PostgreSQL + PostgREST + Auth + Storage) Frontend: React 18 + Vite + React Router + Tailwind CSS 3.4 Design: Dark shell (topbar + sidebar) with warm light content area. DM Serif Display / Instrument Sans / JetBrains Mono typography. Teal #00C4A1 accent.

User Review Required
IMPORTANT

Tech stack confirmation: The plan uses React + Vite + React Router (single-page app with client-side routing). The InsForge download-template tool supports react and nextjs frames. This plan uses the react template. Confirm this is acceptable, or if you prefer Next.js SSR instead.

IMPORTANT

Tailwind CSS 3.4 is mandated by InsForge rules. The design doc specifies a very custom design language — Tailwind will be extended with the custom color tokens, fonts, and spacing from the design doc.

WARNING

Auth provider: The PRD mentions email/password auth with reset password. InsForge supports this natively. No OAuth (Google/GitHub) is listed in the MVP — should we add OAuth buttons on the auth pages for v1, or keep it email-only?

Open Questions
IMPORTANT

Markdown editor choice: The design calls for a markdown-compatible notes editor with a floating toolbar on text selection. Options:

react-md-editor — lightweight, good markdown preview
Tiptap — rich floating toolbar, highly customizable, heavier
Simple textarea + markdown preview toggle — lightest, closest to "terminal grit" ethos
Which approach do you prefer?

IMPORTANT

Charting library for Analytics: The analytics page needs bar charts, area charts, and a GitHub-style heatmap. Options:

Recharts — React-native, declarative, good for area/bar charts
Chart.js + react-chartjs-2 — versatile, performant
Custom SVG — lightest bundle, full design control, more work
Recommendation: Recharts for standard charts + custom SVG for the heatmap grid.

Proposed Changes
The implementation is divided into 6 phases, each producing a testable increment.

Phase 1: Project Scaffolding, Design System & Authentication
Bootstrap the React project from InsForge template, install dependencies, set up routing, the global shell (topbar + sidebar), design tokens, and the full auth flow.

[NEW] Project scaffold via download-template MCP tool (frame: react)
Copies the InsForge React template into the workspace with pre-configured SDK client, .env.local, and Tailwind setup.

[NEW] src/styles/design-tokens.css
Custom CSS custom properties matching the design doc color system:

--bg-base: #F8F7F4, --bg-surface: #FFFFFF, --bg-dark: #0F1117, --bg-sidebar: #161A24, --bg-card-dark: #1A1E2B
--accent: #00C4A1, --accent-warm: #F5A623
--text-primary: #1A1A1A, --text-muted: #8A8784, --text-on-dark: #F0EEE9
[NEW] tailwind.config.js (extend)
Extend Tailwind with design tokens, custom fonts (DM Serif Display, Instrument Sans, JetBrains Mono), and custom spacing.

[NEW] src/layouts/AppLayout.jsx
The persistent authenticated shell:

Topbar: Dark #0F1117 strip with logo (INTERVIEW/FORGE), notification bell, avatar dropdown
Sidebar: Fixed 220px, #161A24, uppercase 11px nav items with Tabler icons, teal active indicator, 4px hover shift. Settings + Sign Out at bottom.
Content area: #F8F7F4 warm white, 1100px max-width, 40px side padding
[NEW] src/layouts/AuthLayout.jsx
Centered card layout for sign-up, sign-in, reset-password pages. Dark background with a single white card.

[NEW] src/pages/auth/SignUp.jsx
[NEW] src/pages/auth/SignIn.jsx
[NEW] src/pages/auth/ResetPassword.jsx
Auth pages using InsForge SDK client.auth.signUp(), client.auth.signIn(), client.auth.resetPassword(). Form inputs follow the design doc: 48px tall, borderless with bottom-border, teal focus state, teal dot for required fields.

[NEW] src/router.jsx
React Router v6 setup:

Public routes: /sign-up, /sign-in, /reset-password
Protected routes (wrapped in AppLayout): /dashboard, /categories, /categories/:id, /topics/:id, /questions, /revisions, /interviews, /analytics
/ redirects to /dashboard
[NEW] src/hooks/useAuth.js
Auth context/hook wrapping InsForge client.auth.getSession() and onAuthStateChange().

[NEW] src/components/ProtectedRoute.jsx
Route guard component that redirects unauthenticated users to /sign-in.

Phase 2: Database Schema & InsForge Backend Setup
Define all database tables, RLS policies, and indexes using InsForge MCP run-raw-sql.

Database tables (via run-raw-sql):
categories

Column	Type	Notes
id	uuid, PK, default gen_random_uuid()	
user_id	uuid, FK → auth.users(id)	NOT NULL
name	text	NOT NULL
icon	text	optional emoji/icon
created_at	timestamptz	default now()
updated_at	timestamptz	default now()
topics

Column	Type	Notes
id	uuid, PK	
user_id	uuid, FK → auth.users(id)	NOT NULL
category_id	uuid, FK → categories(id) ON DELETE CASCADE	NOT NULL
title	text	NOT NULL
notes	text	markdown content
difficulty	text	CHECK IN ('easy','medium','hard')
status	text	CHECK IN ('not_started','learning','practicing','mastered'), default 'not_started'
next_revision_date	date	nullable
created_at	timestamptz	default now()
updated_at	timestamptz	default now()
questions

Column	Type	Notes
id	uuid, PK	
user_id	uuid, FK → auth.users(id)	NOT NULL
topic_id	uuid, FK → topics(id) ON DELETE SET NULL	nullable
title	text	NOT NULL
source	text	e.g. 'LeetCode', 'HackerRank'
difficulty	text	CHECK IN ('easy','medium','hard')
notes	text	
solved_date	date	
created_at	timestamptz	default now()
revisions

Column	Type	Notes
id	uuid, PK	
user_id	uuid, FK → auth.users(id)	NOT NULL
topic_id	uuid, FK → topics(id) ON DELETE CASCADE	NOT NULL
due_date	date	NOT NULL
completed_at	timestamptz	nullable
rating	text	CHECK IN ('easy','medium','hard'), nullable
created_at	timestamptz	default now()
mock_interviews

Column	Type	Notes
id	uuid, PK	
user_id	uuid, FK → auth.users(id)	NOT NULL
company	text	NOT NULL
interview_date	date	NOT NULL
interview_type	text	CHECK IN ('dsa','backend','system_design','ml','devops','behavioral')
rating	integer	CHECK 1–5
mistakes	text	
learnings	text	
created_at	timestamptz	default now()
activity_log

Column	Type	Notes
id	uuid, PK	
user_id	uuid, FK → auth.users(id)	NOT NULL
action	text	e.g. 'solved_question', 'revised_topic', 'added_topic', 'logged_interview'
entity_type	text	'topic', 'question', 'revision', 'interview'
entity_id	uuid	
metadata	jsonb	optional extra data
created_at	timestamptz	default now()
RLS Policies (all tables):
Every table gets:

SELECT: auth.uid() = user_id
INSERT: auth.uid() = user_id
UPDATE: auth.uid() = user_id
DELETE: auth.uid() = user_id
Indexes:
categories(user_id)
topics(user_id, category_id)
topics(user_id, next_revision_date)
questions(user_id, topic_id)
revisions(user_id, due_date)
revisions(user_id, topic_id)
mock_interviews(user_id, interview_date)
activity_log(user_id, created_at DESC)
Phase 3: Core CRUD — Categories, Topics, Questions
Build the main data pages with full CRUD, filtering, and the editorial design language.

[NEW] src/pages/Categories.jsx
3-column responsive grid of dark #1A1E2B category cards. Each card shows:

Category name (DM Serif Display 18px)
3px progress bar (teal gradient)
Completion % + topic count (JetBrains Mono)
"View Topics →" ghost link with 6px hover slide
Overflow menu (edit/delete) on hover
Empty state: italic nudge text
[NEW] src/pages/TopicsList.jsx — /categories/:id
Breadcrumb: DSA / Topics (category name in teal)
Filter bar: Status, Difficulty, Next Revision dropdowns + search input
Topics table with alternating rows, status pills, difficulty dots, hover-reveal actions
Click title → navigate to topic detail
[NEW] src/pages/TopicDetail.jsx — /topics/:id
Header with topic title (DM Serif Display 32px), inline Status/Difficulty segmented controls
Markdown notes editor (2/3 width) with left teal border gutter
Revision panel (1/3 width, sticky): Next Revision date + Easy/Medium/Hard rating buttons with counter-spin animation
Linked questions section below editor
[NEW] src/pages/Questions.jsx — /questions
Stat strip: total solved, this month, today (JetBrains Mono teal numbers)
Filter bar: source, difficulty, topic + search + "Show notes" toggle
Dense 44px-height question table with 6 columns
"+ Log Question" opens right-side slide-in drawer (420px)
[NEW] src/components/Drawer.jsx
Reusable right-side slide-in drawer (420px width, 200ms spring animation). Used by Questions and Interviews pages.

[NEW] src/components/CategoryForm.jsx
[NEW] src/components/TopicForm.jsx
[NEW] src/components/QuestionForm.jsx
Form components following design doc conventions: one decision per row, labels above inputs, 48px tall borderless inputs, teal focus states.

[NEW] src/hooks/useCategories.js
[NEW] src/hooks/useTopics.js
[NEW] src/hooks/useQuestions.js
Data-fetching hooks wrapping InsForge SDK database operations (client.db.from('table').select(), .insert(), .update(), .delete()).

Phase 4: Revision Scheduler & Spaced Repetition Engine
The most time-sensitive feature — implementing the spaced repetition logic and the revision management UI.

[NEW] src/lib/spacedRepetition.js
Pure function implementing the scheduling rules:

Easy: +1d, +7d, +30d, +90d
Medium: +1d, +3d, +7d, +14d
Hard: +1d, +2d, +4d, +7d
Given a rating and current revision count, returns the next due date.

[NEW] src/pages/Revisions.jsx — /revisions
Three horizontal sections: OVERDUE (red wash #FFF5F5), TODAY (amber), UPCOMING (gray).

Revision cards: full-width, 3px left border color-coded, topic name + category pill + due label
"Mark Reviewed" button triggers CSS 3D card-flip to reveal Easy/Medium/Hard rating options
Selecting a rating: collapses card with slide-out animation, creates next revision record, logs activity
[NEW] src/hooks/useRevisions.js
Data hook for revisions with grouped queries:

Overdue: due_date < today AND completed_at IS NULL
Today: due_date = today AND completed_at IS NULL
Upcoming: due_date > today AND completed_at IS NULL
[MODIFY] src/pages/TopicDetail.jsx
Wire the revision panel's Easy/Medium/Hard buttons to create revision records using spacedRepetition.js and show toast confirmation.

Phase 5: Mock Interview Journal & Dashboard
Build the personal interview journal and the command-center dashboard.

[NEW] src/pages/Interviews.jsx — /interviews
Search bar with real-time filtering (fade transition)
Collapsed entry cards: company (DM Serif Display), date (monospace), type pill, 5-dot rating
Click-to-expand in-place: Mistakes (amber left border) + Learnings (teal left border) two-column layout
"+ Log Interview" opens slide-in drawer with: Company, Date, Type (segmented control), 1–5 star tap-to-rate, Mistakes textarea, Learnings textarea
Empty state: italic text, no illustration
[NEW] src/hooks/useInterviews.js
[NEW] src/pages/Dashboard.jsx — /dashboard
The briefing page. 3-column asymmetric grid (45% left, 55% right split into stacked pairs):

Left column:

Progress Summary: Category names + 3px teal gradient progress bars + JetBrains Mono percentages. Amber tint on rows <30%.
Upcoming Revisions: Live queue with color indicators (green/amber/red), topic names, due labels in JetBrains Mono.
Right column top:

Interview Readiness Score: 270° arc dial, large centered score (DM Serif Display 64px), four contributing factor indicators (teal glow or dim).
Right column bottom (50/50):

Today's Goals: Ordered checklist. Checked items get strikethrough + 40% opacity fade.
Recent Activity: Compact timeline feed with left-border line, action verb in semibold, monospace timestamp.
[NEW] src/hooks/useDashboard.js
Aggregation hook that fetches:

Category completion percentages
Upcoming revisions (next 7 days)
Readiness score calculation
Today's goals (pending revisions + question targets)
Recent activity log (last 10 entries)
[NEW] src/lib/readinessScore.js
Composite score calculator based on:

Revision consistency (% of on-time revisions in last 30 days)
Topics completed (% mastered)
Questions solved (count milestone)
Mock interviews completed (count milestone)
Phase 6: Analytics, Polish & Deployment
The final data visualization layer and overall polish pass.

[NEW] src/pages/Analytics.jsx — /analytics
Topic Completion by Category: Horizontal bar chart (Recharts). Teal bars with dash-pattern unfilled track. Hover tooltip: 8 of 12 topics mastered.
Questions Solved Trend: Sparse area chart (Recharts). 2px teal line, low-opacity gradient fill, hover data points.
Revision Heatmap: Full-width custom SVG grid. 14×14px squares, 3px gap. Color scale from #1E222E (zero) through #0E7FA8 to #00D4AA.
Interview Readiness Score: Large centered number (DM Serif Display 80px), four horizontal status indicators, fixed interpretation text based on score bands.
[NEW] src/components/Heatmap.jsx
Custom SVG heatmap component. Takes daily activity counts for the last 365 days.

[NEW] src/hooks/useAnalytics.js
Aggregation hook for analytics data: completion by category, daily question counts, daily revision activity, readiness score.

Polish pass across all pages:
Empty states with design-doc copy (italic, direct, slightly provocative)
Toast notification system (bottom-center, success/error)
Loading skeletons matching card/table shapes
Keyboard shortcuts: E/M/H for revision rating, Escape to close drawers
Responsive breakpoints for tablet/mobile sidebar collapse
Performance: lazy-load route components with React.lazy() + Suspense
Deployment via InsForge create-deployment MCP tool:
Build command: npm run build
Output directory: dist
Environment variables: VITE_INSFORGE_URL, VITE_INSFORGE_ANON_KEY
Verification Plan
Automated Tests
Each phase includes manual verification via the browser:

Phase	Verification
1	Sign up → Sign in → see empty dashboard → Sign out → redirected to sign-in. Reset password flow sends email.
2	Verify tables exist via get-table-schema. Verify RLS by attempting cross-user access.
3	Create category → Create topic → Edit topic → Delete topic. Log question via drawer. Filter/search tables.
4	Rate a topic → revision created with correct future date. Revision page shows overdue/today/upcoming. Card flip + collapse animation works.
5	Log mock interview → appears in journal → expands/collapses. Dashboard shows all 5 widgets with real data. Readiness score updates.
6	Analytics charts render with real data. Heatmap reflects actual activity. Deploy to InsForge hosting and verify production URL.
Manual Verification
Run npm run dev after each phase and visually verify against the wireframes in 
frontend_design2.md
Cross-check design tokens (colors, fonts, spacing) against the spec in 
frontend_design.md
Test on Chrome and Firefox
Verify mobile responsiveness at 768px and 375px breakpoints
Phase Dependency Graph
Phase 1: Scaffold + Auth
Phase 2: Database Schema
Phase 3: CRUD Pages
Phase 4: Revision Scheduler
Phase 5: Interviews + Dashboard
Phase 6: Analytics + Deploy
Each phase is designed to produce a working, testable increment. No phase depends on future phases. Ship early, ship often.