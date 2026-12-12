# EGO — Evolve. Grow. Own It.

> *"Build the person you want to become."*

A minimalist, mobile-first personal development operating system built with **Next.js (TypeScript)**, **Tailwind CSS**, **shadcn/ui**, **Supabase**, **Recharts**, **Lucide**, and **PWA** offline-first sync.

## Features

- **Main Dashboard**: Personalized greeting, EGO streak, today's completion %, weekly progress, overall development score, daily motivational thought, 8 dimension progress cards, and "Today's Activities" checklist.
- **8-Dimension Daily Habit Tracker**: Independent activity tracking across all 8 dimensions with complete/skip toggles, notes, custom activities, editing, frequencies, and reminders.
- **Curiosity Hub (7-Day Learning System)**: Monday (Psychology) through Sunday (Technology) with all 7 structured reflection fields, manual topic creation, completion tracking, and learning history.
- **Communication Practice**: Daily speaking prompts, 2-minute timer, browser `MediaRecorder` voice recording (with explicit permission), playback & saved sessions, vocabulary journal with pronunciation notes, storytelling, PREP framework exercises, and weekly presentation challenges.
- **Career Development**: 10 technical categories (Programming, DSA, Mathematics, ML, Deep Learning, Generative AI, LLMs & RAG, Agentic AI, Projects, Interview prep) with goals, topic completion, coding problem log, project milestones, GitHub links, and technical notes.
- **Physical Development**: Workout logging, daily steps, water intake, sleep duration, exercise history, and weekly summary charts.
- **Journal & Reflection**: Private daily reflection prompts, calendar view, search, tags, and mood tracking.
- **Weekly & Monthly Reviews**: Recharts analytics, strongest/weakest dimension insights, consistency trends, and 1–10 dimension self-ratings.
- **Subtle Gamification & Goals**: Daily streaks, personal bests, progress levels, weekly milestones, monthly challenges, achievement badges, and Daily/Weekly/Monthly/90-day goal tracking.
- **PWA & Cross-Device Sync**: Installable on Android, iOS, and desktop; offline cache + mutation sync queue; Supabase Auth (Google + Email/Password) with Row Level Security.

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Supabase (optional — works immediately in Local Mode without env vars)**:
   - Create a project on [Supabase](https://supabase.com).
   - Run `supabase/schema.sql` in the Supabase SQL Editor.
   - Enable Google OAuth and Email/Password providers in **Authentication → Providers**.
   - Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

3. **Run locally**:
   ```bash
   npm run dev
   ```

4. **Deploy to Vercel**:
   - Push to GitHub and import into [Vercel](https://vercel.com).
   - Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Environment Variables.
   - Add your Vercel domain to Supabase **Authentication → URL Configuration**.
