# InterviewForge ⚒️

> An editorial technical interview preparation workstation designed to build deep recall, track solved questions, and audit mock interview takeaways.

InterviewForge is a high-fidelity workstation built for software engineers who want a structured, data-driven approach to tracking their preparation. Instead of generic lists, it offers a premium, styled console to record solved problems, take markdown notes, reschedule topic reviews using spaced repetition intervals, and analyze mock interview failures.

---

## ⚡ Design Philosophy: Stark & Premium
InterviewForge is built with a bespoke editorial design system that rejects standard visual tropes:
*   **Color Palette**: Strictly adheres to a clean, focus-oriented styling system. High-contrast **Slate-Dark** (`#161A24`) control shells, warm **Paper-Cream** (`#FDFDFD` / `#F8F7F4`) bases, electric **Teal** (`#00C4A1`) highlights, and warning **Amber** (`#F5A623`) feedback.
*   **Anti-Glassmorphism**: Rejects blurry transparent overlays in favor of solid crisp borders, clean hairline rules, and classic editorial serif typography (using *DM Serif Display* headers paired with readable sans-serif text).
*   **Dynamic Response**: Subtle micro-interactions, smooth CSS grid expansions, and elegant 3D card flips that make the workstation feel tactile and alive.

---

## 💎 Core Features

### 1. Unified Dashboard Command Center
A control panel aggregating preparation metrics in real-time:
*   **270° SVG Readiness Arc**: An animated circular gauge calculating your compound readiness score (0-100%) by balancing topic masteries, question volume, active revision streaks, and mock logs.
*   **Interactive Preparation Checklist**: Dynamically generates goals (e.g., pending due reviews, solving platform questions), preserving completion states in browser `localStorage`.
*   **Module Tracking & Recent Activity**: Interactive list trackers showing category completion, alongside relative audit timestamps (*Just now*, *2 hours ago*).

### 2. Spaced Repetition Timeline & 3D Card Flips
An automated scheduler built to defeat the forgetting curve:
*   **Timeline Gaps**: Pending tasks are sorted chronologically into **Overdue** (marked with thick warning-red borders), **Due Today** (warm warning-amber), and **Upcoming** (sleek teal).
*   **3D Recall Ratings**: Click **"Mark Reviewed"** to trigger a smooth 3D flip card interaction. Rate your memory confidence on the dark back-face (**Easy**, **Medium**, **Hard**) to trigger a physical card height collapse and update its future due-date using a type-safe interval calculator.

### 3. Markdown Sandbox & Live Regex Compiler
A gorgeous, split-workspace notes editor:
*   **Compiled vs. Monospace Editor**: Instantly toggle between a live preview and a clean monospace writing sandbox.
*   **Regex Compiler**: Includes a custom lightweight parser converting standard Markdown (headers `#`, `##`, `###`, bullets `-`, code blocks ` ``` `, links `[text](url)`, bold/italics, and blockquotes) into HTML instantly.
*   **Autosave States**: Monitors changes in real-time with visual "Unsaved Changes" badges and top-bar database save triggers.

### 4. Mock Interview Journal
An audit log to convert close failures into future successes:
*   **Company timeline**: Log company mock interviews, dates, categories, and custom 5-dot ratings.
*   **Expand-in-Place takeaways**: Tapping a journal entry smoothly expands it inline to reveal two editorial review columns:
    *   *Mistakes & Blindspots* (highlighted with a thick amber left border).
    *   *Learnings & Actions* (highlighted with a thick teal left border).

### 5. Custom SVG War Room Analytics
Lightweight, beautiful visual analytics built entirely as native SVG vectors to avoid React 19 charting conflicts:
*   **Curved Area Solver Line Chart**: Renders a beautiful questions solved trend line over the past 7 days with a closed teal gradient fill and interactive hover nodes.
*   **Annual Heatmap**: A custom 53-week interactive activity grid mapping daily revision counts with custom hover tooltips.

---

## 🛠️ Technology Stack
*   **Frontend**: React 19, Vite, React Router, Tailwind CSS 3.4
*   **Icons**: Tabler Icons v3 (`@tabler/icons-react`)
*   **Database & Auth**: Remote Postgres via [InsForge BaaS](https://insforge.dev) PostgREST & Auth SDK
*   **Environment Validation**: Strictly verified TypeScript checking (`npx tsc --noEmit`)

---

## 🚀 Local Development Setup

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd InterviewForge
npm install
```

### 2. Link your InsForge Project
Connect the CLI to your remote InsForge project instance:
```bash
npx @insforge/cli link --project-id <your-project-id>
```

### 3. Environment Variables
Copy `.env.example` to `.env.local` and add your credentials:
```env
VITE_INSFORGE_BASE_URL=https://wfg5efdd.ap-southeast.insforge.app
VITE_INSFORGE_ANON_KEY=your-anon-public-key
```

### 4. Run the Dev Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📦 Production Build & Deploying
To compile static production-ready assets:
```bash
npm run build
```
This outputs fully minified bundles into the `dist/` directory, compatible with Vercel or Netlify hosting.

### Vercel Deployment
To host on Vercel, ensure you configure the following:
*   **Framework Preset**: Vite
*   **Output Directory**: `dist`
*   **Redirect Rewrites**: Configure single-page-application routing in Vercel to route all paths back to `index.html` (this is pre-configured in `vercel.json` at the root of the repository).
