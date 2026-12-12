'use client';

import React from 'react';
import { Award, CheckCircle2, Flame, Lock, Scale, Shield, ShieldCheck, Trophy } from 'lucide-react';
import { useEgo } from '@/components/providers/EgoProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ACHIEVEMENT_DEFINITIONS } from '@/lib/constants';

export function MilestonesView() {
  const { state, metrics } = useEgo();
  const unlockedKeys = new Set(state.achievements.map((a) => a.badgeKey));

  const totalCompleted = state.activityLogs.filter((l) => l.status === 'completed').length;
  const completedTopics = state.learningTopics.filter((t) => t.isCompleted).length;
  const techDone = state.technicalLearning.filter((t) => t.status === 'completed').length;

  const badgeProgress: Record<string, { current: number; target: number }> = {
    first_step: { current: Math.min(1, totalCompleted), target: 1 },
    streak_3: { current: Math.min(3, metrics.personalBestStreak), target: 3 },
    streak_7: { current: Math.min(7, metrics.personalBestStreak), target: 7 },
    streak_30: { current: Math.min(30, metrics.personalBestStreak), target: 30 },
    curious_mind: { current: Math.min(3, completedTopics), target: 3 },
    articulate_voice: { current: Math.min(3, state.speakingSessions.length), target: 3 },
    deep_reflector: { current: Math.min(5, state.journals.length), target: 5 },
    builder_mindset: { current: Math.min(5, techDone), target: 5 },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Consistency &amp; Milestones</h1>
        <p className="text-sm text-muted-foreground">
          Rewarding genuine consistency, reflection, and balanced growth across all eight dimensions.
        </p>
      </div>

      {/* Level, Streak Shields, Equilibrium, Badges */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <img
            src="/assets/bg/topo-sage.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75 dark:hidden"
          />
          <img
            src="/assets/bg/hero-dark-espresso.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-right opacity-70 dark:block"
          />
          <CardContent className="relative z-10 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Mastery Rank</span>
              <ShieldCheck className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 text-lg font-semibold">
              Level {metrics.level} · {metrics.levelTitle}
            </p>
            <Progress value={metrics.levelProgress} className="mt-3 h-1.5" />
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              {metrics.masteryXp} XP · {metrics.levelProgress}% to next level
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Streak &amp; Shields</span>
              <Flame className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-semibold">{metrics.currentStreak} days</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5 text-sky-500" />
              {metrics.streakShields} Shield{metrics.streakShields === 1 ? '' : 's'} (1 per 7d streak)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Equilibrium Bonus</span>
              <Scale className="h-4 w-4 text-indigo-500" />
            </div>
            <p className="mt-2 text-lg font-semibold">
              {metrics.equilibriumUnlocked ? '1.15x Active' : 'Locked'}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Keep all 8 dimensions ≥ 50% weekly
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Earned Badges</span>
              <Trophy className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-semibold">
              {state.achievements.length} / {ACHIEVEMENT_DEFINITIONS.length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {totalCompleted} activities completed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 30-Day Heatmap */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">30-Day Consistency Heatmap</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-10 gap-2 sm:grid-cols-15">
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
                  className={`h-5 w-full rounded-md ${bgClass}`}
                />
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Achievement Badges with Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Award className="h-4 w-4" /> Milestone Trophies
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ACHIEVEMENT_DEFINITIONS.map((def) => {
            const isUnlocked = unlockedKeys.has(def.key);
            const prog = badgeProgress[def.key] || { current: 0, target: 1 };
            const pct = Math.round((prog.current / prog.target) * 100);
            return (
              <div
                key={def.key}
                className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  isUnlocked ? 'border-primary/40 bg-primary/5' : 'border-border'
                }`}
              >
                <div className="mt-0.5">
                  {isUnlocked ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{def.title}</p>
                    <Badge variant={isUnlocked ? 'success' : 'secondary'} className="text-[10px]">
                      {isUnlocked ? 'Unlocked' : `${prog.current}/${prog.target}`}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{def.description}</p>
                  <Progress value={pct} className="h-1" />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
