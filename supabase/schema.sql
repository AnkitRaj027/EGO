-- EGO: Evolve. Grow. Own It.
-- Complete Supabase PostgreSQL Schema with Row Level Security (RLS)
-- Run this in your Supabase SQL Editor.

create extension if not exists "uuid-ossp";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text not null default 'Ankit',
  timezone text not null default 'Asia/Kolkata',
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  notification_preferences jsonb not null default '{
    "dailyActivities": true,
    "dailyTime": "08:00",
    "learningTopics": true,
    "learningTime": "13:00",
    "speakingExercises": true,
    "speakingTime": "18:00",
    "weeklyReview": true,
    "weeklyDay": "Sunday",
    "monthlyReview": true
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1), 'Ankit')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Habits
create table if not exists public.habits (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  dimension_id text not null,
  title text not null,
  frequency text not null default 'daily' check (frequency in ('daily', 'weekdays', '3x_week', 'weekly')),
  reminder_time text,
  is_default boolean not null default false,
  is_archived boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.habits enable row level security;
create policy "Users manage own habits" on public.habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3. Daily Activity Logs
create table if not exists public.daily_activity_logs (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  habit_id text not null,
  log_date date not null,
  status text not null check (status in ('completed', 'skipped', 'pending')),
  notes text default '',
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, habit_id, log_date)
);

alter table public.daily_activity_logs enable row level security;
create policy "Users manage own activity logs" on public.daily_activity_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4. Goals
create table if not exists public.goals (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  description text default '',
  dimension_id text not null,
  horizon text not null check (horizon in ('daily', 'weekly', 'monthly', '90_day')),
  start_date date not null,
  target_date date not null,
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.goals enable row level security;
create policy "Users manage own goals" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 5. Journals
create table if not exists public.journals (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  entry_date date not null,
  mood text not null default 'grounded',
  tags text[] not null default '{}',
  learned_today text default '',
  made_happy text default '',
  challenged_me text default '',
  where_improved text default '',
  do_differently text default '',
  free_notes text default '',
  is_private boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.journals enable row level security;
create policy "Users manage own journals" on public.journals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 6. Learning Topics (Curiosity Hub)
create table if not exists public.learning_topics (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  scheduled_date date not null,
  day_of_week text not null,
  subject text not null,
  title text not null,
  what_i_learned text default '',
  interesting_facts text[] not null default '{"","",""}',
  personal_opinion text default '',
  real_world_example text default '',
  conversation_questions text[] not null default '{"",""}',
  explore_questions text default '',
  is_completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.learning_topics enable row level security;
create policy "Users manage own learning topics" on public.learning_topics for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 7. Vocabulary
create table if not exists public.vocabulary (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  word text not null,
  meaning text not null,
  pronunciation_note text default '',
  example_sentence text default '',
  learned_date date not null,
  created_at timestamptz not null default now()
);

alter table public.vocabulary enable row level security;
create policy "Users manage own vocabulary" on public.vocabulary for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 8. Speaking Sessions
create table if not exists public.speaking_sessions (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  session_date date not null,
  exercise_type text not null check (exercise_type in ('daily_prompt', 'storytelling', 'prep', 'presentation')),
  prompt text not null,
  duration_seconds integer not null default 0,
  audio_url text,
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.speaking_sessions enable row level security;
create policy "Users manage own speaking sessions" on public.speaking_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 9. Technical Learning (Career Development)
create table if not exists public.technical_learning (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  category text not null,
  item_type text not null check (item_type in ('goal', 'topic', 'coding_problem', 'project', 'interview')),
  title text not null,
  status text not null default 'in_progress' check (status in ('planned', 'in_progress', 'completed')),
  difficulty text default 'medium',
  github_url text default '',
  notes text default '',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.technical_learning enable row level security;
create policy "Users manage own technical learning" on public.technical_learning for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 10. Workout & Physical Logs
create table if not exists public.workout_logs (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  log_date date not null,
  workout_type text not null default 'Walk / Run',
  duration_minutes integer not null default 0,
  steps integer not null default 0,
  water_ml integer not null default 0,
  sleep_hours numeric(4,1) not null default 7.5,
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.workout_logs enable row level security;
create policy "Users manage own workout logs" on public.workout_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 11. Weekly & Monthly Reviews
create table if not exists public.reviews (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  review_type text not null check (review_type in ('weekly', 'monthly')),
  period_start date not null,
  period_end date not null,
  dimension_ratings jsonb not null default '{}'::jsonb,
  reflections text default '',
  achievements text default '',
  focus_areas text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reviews enable row level security;
create policy "Users manage own reviews" on public.reviews for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 12. Achievements
create table if not exists public.achievements (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  badge_key text not null,
  title text not null,
  description text not null,
  unlocked_at timestamptz not null default now(),
  unique (user_id, badge_key)
);

alter table public.achievements enable row level security;
create policy "Users manage own achievements" on public.achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
