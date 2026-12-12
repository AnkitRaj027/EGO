'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Flame,
  Quote,
  Shield,
  SkipForward,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DIMENSIONS } from '@/lib/constants';
import { DimensionId } from '@/lib/types';
import { formatDisplayDate, getDailyThought, getGreeting, getTodayISO } from '@/lib/utils';

export type NavSection =
  | 'dashboard'
  | 'habits'
  | 'curiosity'
  | 'communication'
  | 'career'
  | 'physical'
  | 'journal'
  | 'reviews'
  | 'goals'
  | 'milestones'
  | 'settings';

interface DashboardViewProps {
  onNavigate: (section: NavSection, dimensionFilter?: DimensionId) => void;
}

function ActivityRing({
  radius,
  stroke,
  progress,
  color,
}: {
  radius: number;
  stroke: number;
  progress: number;
  color: string;
}) {
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, progress)) / 100) * circumference;

  return (
    <>
      <circle
        stroke={color}
        strokeOpacity={0.16}
        fill="transparent"
        strokeWidth={stroke}
        r={normalizedRadius}
        cx={64}
        cy={64}
      />
      <circle
        stroke={color}
        fill="transparent"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${circumference} ${circumference}`}
        style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease' }}
        r={normalizedRadius}
        cx={64}
        cy={64}
      />
    </>
  );
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const { state, metrics, setActivityStatus } = useEgo();
  const [selectedDim, setSelectedDim] = useState<DimensionId | 'all'>('all');

  const today = getTodayISO();
  const greeting = getGreeting();
  const displayDate = formatDisplayDate();
  const dailyThought = getDailyThought(today);

  const todayLogMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const l of state.activityLogs) {
      if (l.logDate === today) map.set(l.habitId, l.status);
    }
    return map;
  }, [state.activityLogs, today]);

  const todaysHabits = useMemo(() => {
    return state.habits
      .filter((h) => !h.isArchived && (selectedDim === 'all' || h.dimensionId === selectedDim))
      .slice(0, 12);
  }, [state.habits, selectedDim]);

  return (
    <div className="space-y-6">
      {/* Warm Paper & Ink Hero Card (Combo C Light / Combo D Dark) */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm">
        <img
          src="/assets/bg/hero-light-ink.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-90 dark:hidden"
        />
        <img
          src="/assets/bg/hero-dark-espresso.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-right opacity-90 dark:block"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFFDF8]/95 via-[#FFFDF8]/75 to-transparent dark:from-[#24201C]/95 dark:via-[#24201C]/75 dark:to-transparent" />
        <div className="relative z-10 p-6 sm:p-7">
          <p
            suppressHydrationWarning
            className="font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground"
          >
            {displayDate}
          </p>
          <h1
            suppressHydrationWarning
            className="mt-1.5 text-3xl font-normal tracking-tight sm:text-4xl"
          >
            {state.profile.fullName ? `${greeting}, ${state.profile.fullName}.` : `${greeting}.`}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Build the person you want to become.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 border-border bg-secondary/80 px-3 py-1 font-mono text-xs backdrop-blur-sm"
            >
              <Flame className="h-3.5 w-3.5 text-primary" />
              {metrics.currentStreak} day streak
            </Badge>
            <Badge
              variant="outline"
              className="gap-1.5 border-border bg-secondary/80 px-3 py-1 font-mono text-xs text-accent backdrop-blur-sm"
            >
              <Shield className="h-3.5 w-3.5" />
              {metrics.streakShields} shield{metrics.streakShields === 1 ? '' : 's'}
            </Badge>
            <Badge className="bg-primary/15 px-3 py-1 font-mono text-xs text-primary hover:bg-primary/20">
              Level {metrics.level} · {metrics.levelTitle}
            </Badge>
          </div>
        </div>
      </div>

      {/* Concentric Activity Rings + 30-Day Heatmap */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardContent className="flex items-center gap-5 p-5">
            <svg width={128} height={128} className="shrink-0 -rotate-90">
              <ActivityRing radius={58} stroke={10} progress={metrics.ringHabitsPct} color="#0284C7" />
              <ActivityRing radius={44} stroke={10} progress={metrics.ringLearningPct} color="#D97706" />
              <ActivityRing radius={30} stroke={10} progress={metrics.ringPhysicalPct} color="#059669" />
            </svg>
            <div className="space-y-2 text-xs">
              <p className="text-sm font-semibold">Today&apos;s Rings</p>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0284C7]" />
                <span className="text-muted-foreground">Habits:</span>
                <span className="font-semibold">{metrics.ringHabitsPct}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
                <span className="text-muted-foreground">Learn &amp; Speak:</span>
                <span className="font-semibold">{metrics.ringLearningPct}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" />
                <span className="text-muted-foreground">Physical:</span>
                <span className="font-semibold">{metrics.ringPhysicalPct}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">30-Day Momentum</p>
                <p className="text-xs text-muted-foreground">
                  {metrics.masteryXp} Mastery XP {metrics.equilibriumUnlocked ? '· 1.15x Equilibrium Active' : ''}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('milestones')}>
                Milestones <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="mt-4 grid grid-cols-10 gap-1.5 sm:grid-cols-15">
              {metrics.heatmap30.map((day) => {
                const bgClass =
                  day.level === 0
                    ? 'bg-secondary'
                    : day.level === 1
                    ? 'bg-emerald-500/25'
                    : day.level === 2
                    ? 'bg-emerald-500/50'
                    : day.level === 3
                    ? 'bg-emerald-500/75'
                    : 'bg-emerald-500';
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.completion}%`}
                    className={`h-4 w-full rounded-[4px] ${bgClass}`}
                  />
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top KPI Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Today&apos;s Completion</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight">{metrics.todayPercent}%</span>
              <span className="text-xs text-muted-foreground">
                {metrics.todayCompletedCount}/{metrics.todayTotalCount} done
              </span>
            </div>
            <Progress value={metrics.todayPercent} className="mt-3 h-1.5" />
          </CardContent>
        </Card>

        <Card className="transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">EGO Streak</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight">{metrics.currentStreak}d</span>
              <span className="text-xs text-muted-foreground">Best {metrics.personalBestStreak}d</span>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              <span>Daily consistency</span>
            </div>
          </CardContent>
        </Card>

        <Card className="transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Weekly Progress</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight">{metrics.weeklyPercent}%</span>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </div>
            <Progress value={metrics.weeklyPercent} className="mt-3 h-1.5" />
          </CardContent>
        </Card>

        <Card className="transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Development Score</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight">{metrics.overallScore}</span>
              <span className="text-xs text-muted-foreground">/ 100</span>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Target className="h-3.5 w-3.5 text-accent" />
              <span>
                {metrics.weakestDimension
                  ? `Focus: ${metrics.weakestDimension.shortName}`
                  : 'Balanced'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Motivational Thought */}
      <Card className="border-border/80 bg-secondary/40">
        <CardContent className="flex items-start gap-3 p-4">
          <Quote className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium leading-relaxed text-foreground">{dailyThought}</p>
            <p className="mt-1 text-xs text-muted-foreground">Daily Thought</p>
          </div>
        </CardContent>
      </Card>

      {/* Prominent Today's Activities */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle>Today&apos;s Activities</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Independent daily check-ins across your eight dimensions
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('habits')}>
            Full Tracker <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedDim('all')}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                selectedDim === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              All
            </button>
            {DIMENSIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDim(d.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  selectedDim === d.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {d.shortName}
              </button>
            ))}
          </div>

          <div className="divide-y divide-border rounded-lg border border-border">
            {todaysHabits.map((habit) => {
              const status = todayLogMap.get(habit.id) || 'pending';
              const dim = DIMENSIONS.find((d) => d.id === habit.dimensionId);
              return (
                <div
                  key={habit.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-secondary/30"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActivityStatus(habit.id, status === 'completed' ? 'pending' : 'completed')
                    }
                    className="flex min-w-0 flex-1 items-center gap-3 text-left active:scale-[0.99]"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-transform duration-150 ${
                        status === 'completed'
                          ? 'scale-105 border-primary bg-primary text-primary-foreground'
                          : status === 'skipped'
                          ? 'border-muted-foreground/40 bg-secondary text-muted-foreground'
                          : 'border-input bg-card'
                      }`}
                    >
                      {status === 'completed' && <Check className="h-3.5 w-3.5" />}
                      {status === 'skipped' && <SkipForward className="h-3 w-3" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-medium ${
                          status === 'completed'
                            ? 'text-muted-foreground line-through'
                            : status === 'skipped'
                            ? 'text-muted-foreground italic'
                            : 'text-foreground'
                        }`}
                      >
                        {habit.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">{dim?.shortName}</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivityStatus(habit.id, status === 'skipped' ? 'pending' : 'skipped')
                    }
                    className="shrink-0 rounded-md px-2 py-1 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    {status === 'skipped' ? 'Undo skip' : 'Skip'}
                  </button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Eight Dimension Cards with 3D Icons */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight">Eight Dimensions</h2>
          <span className="text-xs text-muted-foreground">Tap any card to open activities</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.dimensionMetrics.map((dm) => (
            <Card
              key={dm.dimensionId}
              className="cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md"
              onClick={() => onNavigate('habits', dm.dimensionId)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-xl bg-secondary/70 p-0.5 ring-1 ring-border">
                      <img
                        src={`/assets/3d/${dm.dimensionId}.webp`}
                        alt={`${dm.shortName} 3D icon`}
                        className="h-10 w-10 rounded-[10px] object-cover"
                      />
                    </div>
                    <span className="text-sm font-semibold">{dm.shortName}</span>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {dm.todayCompleted}/{dm.todayTotal}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted-foreground">Today</span>
                    <span className="font-medium">{dm.todayPercent}%</span>
                  </div>
                  <Progress value={dm.todayPercent} indicatorColor={dm.accentColor} className="h-1.5" />
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground">
                  <span>Weekly: {dm.weeklyPercent}%</span>
                  <span>Monthly: {dm.monthlyPercent}%</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
