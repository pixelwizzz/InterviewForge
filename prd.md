# InterviewForge - Product Requirements Document (PRD)

## Product Overview

### Product Name

InterviewForge

### Tagline

The Operating System for Technical Interview Preparation.

### Vision

Interview preparation today is fragmented across multiple tools:

* LeetCode for coding questions
* Notion for notes
* Google Calendar for revision reminders
* Excel sheets for progress tracking
* Documents for mock interview feedback

InterviewForge unifies the entire interview preparation workflow into a single platform, enabling users to learn, revise, track progress, and prepare systematically for technical interviews.

---

# Problem Statement

Candidates preparing for software engineering and technology interviews struggle with:

1. Managing learning resources across multiple platforms.
2. Remembering when to revise previously studied concepts.
3. Tracking preparation progress across multiple domains.
4. Measuring interview readiness objectively.
5. Organizing mock interview feedback and improvement plans.

As preparation duration increases, knowledge retention decreases due to lack of structured revision.

InterviewForge addresses this through integrated preparation management and spaced repetition scheduling.

---

# Target Users

## Primary Users

### Computer Science Students

Preparing for:

* Internships
* Campus placements
* Graduate hiring programs

### Software Engineers

Preparing for:

* Job switches
* Promotions
* FAANG interviews

---

## Secondary Users

### Bootcamp Students

Need structured learning and revision tracking.

### Career Transition Professionals

Moving into software engineering, data science, machine learning, cloud, or DevOps roles.

---

# Goals

## Business Goals

* Create a highly engaging productivity tool.
* Encourage daily platform usage.
* Build a reusable SaaS foundation.
* Enable future premium features.

---

## User Goals

Users should be able to:

* Organize preparation topics.
* Take structured notes.
* Track solved questions.
* Schedule revisions automatically.
* Monitor preparation progress.
* Log mock interview feedback.

---

# Success Metrics

### Engagement

* Daily Active Users (DAU)
* Weekly Active Users (WAU)

### Learning Metrics

* Topics Created
* Revisions Completed
* Questions Solved
* Mock Interviews Logged

### Retention Metrics

* 7-Day Retention
* 30-Day Retention

---

# Core Features

## 1. Authentication

### Description

Users must be able to:

* Sign Up
* Sign In
* Sign Out
* Reset Password

### Acceptance Criteria

* Secure authentication flow.
* Persistent sessions.
* Protected routes.

---

# 2. Learning Categories

### Description

Users organize preparation into categories.

### Default Categories

* DSA
* Backend
* System Design
* Machine Learning
* DevOps
* Cloud

### User Actions

* Create category
* Edit category
* Delete category

### Acceptance Criteria

* Categories are user-specific.
* Categories persist across sessions.

---

# 3. Topic Management

### Description

Each category contains multiple topics.

### Example

Backend

* REST APIs
* Authentication
* Caching
* Databases

### Fields

* Title
* Notes
* Difficulty
* Status
* Next Revision Date

### Status Options

* Not Started
* Learning
* Practicing
* Mastered

### Acceptance Criteria

* CRUD operations available.
* Notes support markdown.

---

# 4. Question Tracker

### Description

Track solved interview questions.

### Fields

* Question Title
* Source
* Difficulty
* Topic
* Notes
* Solved Date

### Examples

* Two Sum
* LRU Cache
* Design URL Shortener

### Acceptance Criteria

* Questions linked to topics.
* Search functionality available.

---

# 5. Revision Scheduler

### Description

Automatically schedule future revisions using spaced repetition.

### User Review Ratings

* Easy
* Medium
* Hard

### Scheduling Rules

#### Easy

Day 1
Day 7
Day 30
Day 90

#### Medium

Day 1
Day 3
Day 7
Day 14

#### Hard

Day 1
Day 2
Day 4
Day 7

### Acceptance Criteria

* Next revision generated automatically.
* Dashboard shows pending revisions.

---

# 6. Mock Interview Journal

### Description

Track interview experiences.

### Fields

* Company
* Date
* Interview Type
* Performance Rating
* Mistakes
* Learnings

### Interview Types

* DSA
* Backend
* System Design
* ML
* DevOps
* Behavioral

### Acceptance Criteria

* Searchable logs.
* Chronological history.

---

# 7. Dashboard

### Description

Central preparation overview.

### Widgets

#### Progress Summary

Display completion percentage by category.

#### Upcoming Revisions

Display topics requiring review.

#### Today's Goals

Display recommended tasks.

#### Recent Activity

Display latest actions.

### Acceptance Criteria

* Dashboard loads within 2 seconds.
* Data updates in real-time.

---

# 8. Analytics

### Description

Visual representation of progress.

### Metrics

#### Topic Completion

Percentage completed by category.

#### Revision Heatmap

Daily revision activity.

#### Questions Solved

Trend over time.

#### Interview Readiness Score

Composite score based on:

* Revision consistency
* Topics completed
* Questions solved
* Mock interviews completed

### Acceptance Criteria

* Interactive charts.
* Mobile-friendly.

---

# User Stories

## Student

"As a student, I want to track my interview preparation so that I know what to study next."

## Software Engineer

"As an engineer, I want automatic revision reminders so that I retain concepts over time."

## Job Seeker

"As a candidate, I want to monitor my readiness level so that I know when to start applying."

---

# Non-Functional Requirements

## Performance

* Initial page load under 3 seconds.
* Dashboard API response under 500 ms.

## Security

* Secure authentication.
* Row-level user isolation.
* Encrypted secrets.

## Reliability

* 99.9% uptime target.

## Scalability

Support:

* 10,000 users
* 100,000 topics
* 1 million revision records

---

# Future Enhancements

## Phase 2

### AI Interview Coach

Analyze mock interview transcripts.

### Resume Parser

Generate personalized preparation roadmap.

### Company-Specific Preparation

Create preparation plans for:

* Google
* Amazon
* Microsoft
* Uber
* Atlassian

### AI Revision Quiz Generator

Generate revision questions from notes.

### Community Study Rooms

Collaborative preparation spaces.

---

# MVP Definition

Version 1 is complete when users can:

* Authenticate
* Create categories
* Create topics
* Write notes
* Track solved questions
* Log mock interviews
* Receive spaced repetition schedules
* View progress dashboard

At this stage, InterviewForge successfully delivers its core promise:

"Never forget what you've learned while preparing for technical interviews."
