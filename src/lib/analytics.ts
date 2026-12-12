import { ACHIEVEMENT_DEFINITIONS, DIMENSIONS } from './constants';
import { Achievement, DimensionId, EgoStoreState } from './types';
import { getPastNDates, getTodayISO } from './utils';

export interface DimensionMetrics {
  dimensionId: DimensionId;
  name: string;
  shortName: string;
  accentColor: string;
  todayCompleted: number;
  todayTotal: number;
  todayPercent: number;
  weeklyPercent: number;
  monthlyPercent: number;
}

export interface HeatmapDay {
  date: string;
  completion: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface EgoDashboardMetrics {
  todayCompletedCount: number;
  todayTotalCount: number;
  todayPercent: number;
  weeklyPercent: number;
  monthlyPercent: number;
  currentStreak: number;
  personalBestStreak: number;
  streakShields: number;
  equilibriumUnlocked: boolean;
  overallScore: number;
  masteryXp: number;
  level: number;
  levelTitle: string;
  levelProgress: number;
  ringHabitsPct: number;
  ringLearningPct: number;
  ringPhysicalPct: number;
  dimensionMetrics: DimensionMetrics[];
  strongestDimension: DimensionMetrics | null;
  weakestDimension: DimensionMetrics | null;
  consistencyTrend: { date: string; label: string; completion: number }[];
  heatmap30: HeatmapDay[];
}

const LEVEL_TITLES = [
  'Initiator',
  'Builder',
  'Practitioner',
  'Craftsperson',
  'Strategist',
  'Architect',
  'Mastery Seeker',
  'Sovereign',
];

export function computeDashboardMetrics(state: EgoStoreState): EgoDashboardMetrics {
  const today = getTodayISO();
  const activeHabits = state.habits.filter((h) => !h.isArchived);
  const past7 = getPastNDates(7);
  const past30 = getPastNDates(30);

  const logLookup = new Map<string, string>();
  for (const log of state.activityLogs) {
    logLookup.set(`${log.habitId}::${log.logDate}`, log.status);
  }

  let todayCompletedCount = 0;
  let todayTotalCount = 0;

  const dimensionMetrics: DimensionMetrics[] = DIMENSIONS.map((dim) => {
    const dimHabits = activeHabits.filter((h) => h.dimensionId === dim.id);
    let dTodayDone = 0;
    let dTodayApplicable = 0;

    for (const h of dimHabits) {
      const status = logLookup.get(`${h.id}::${today}`);
      if (status !== 'skipped') {
        dTodayApplicable += 1;
        if (status === 'completed') dTodayDone += 1;
      }
    }

    todayCompletedCount += dTodayDone;
    todayTotalCount += dTodayApplicable;

    const calcWindow = (dates: string[]) => {
      if (dimHabits.length === 0) return 0;
      let done = 0;
      let possible = 0;
      for (const dt of dates) {
        for (const h of dimHabits) {
          const st = logLookup.get(`${h.id}::${dt}`);
          if (st !== 'skipped') {
            possible += 1;
            if (st === 'completed') done += 1;
          }
        }
      }
      return possible > 0 ? Math.round((done / possible) * 100) : 0;
    };

    const todayPercent = dTodayApplicable > 0 ? Math.round((dTodayDone / dTodayApplicable) * 100) : 0;
    const weeklyPercent = calcWindow(past7);
    const monthlyPercent = calcWindow(past30);

    return {
      dimensionId: dim.id,
      name: dim.name,
      shortName: dim.shortName,
      accentColor: dim.accentColor,
      todayCompleted: dTodayDone,
      todayTotal: dTodayApplicable,
      todayPercent,
      weeklyPercent,
      monthlyPercent,
    };
  });

  const todayPercent = todayTotalCount > 0 ? Math.round((todayCompletedCount / todayTotalCount) * 100) : 0;

  const calcGlobalWindow = (dates: string[]) => {
    if (activeHabits.length === 0) return 0;
    let done = 0;
    let possible = 0;
    for (const dt of dates) {
      for (const h of activeHabits) {
        const st = logLookup.get(`${h.id}::${dt}`);
        if (st !== 'skipped') {
          possible += 1;
          if (st === 'completed') done += 1;
        }
      }
    }
    return possible > 0 ? Math.round((done / possible) * 100) : 0;
  };

  const weeklyPercent = calcGlobalWindow(past7);
  const monthlyPercent = calcGlobalWindow(past30);

  const completedDates = new Set(
    state.activityLogs.filter((l) => l.status === 'completed').map((l) => l.logDate)
  );

  let currentStreak = 0;
  const cursor = new Date();
  if (!completedDates.has(getTodayISO(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (completedDates.has(getTodayISO(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const sortedDates = Array.from(completedDates).sort();
  let personalBestStreak = 0;
  let run = 0;
  let prevTime: number | null = null;
  for (const dStr of sortedDates) {
    const t = new Date(`${dStr}T00:00:00Z`).getTime();
    if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > personalBestStreak) personalBestStreak = run;
    prevTime = t;
  }

  const bestStreak = Math.max(personalBestStreak, currentStreak);
  const streakShields = Math.floor(bestStreak / 7);
  const equilibriumUnlocked =
    dimensionMetrics.length > 0 && dimensionMetrics.every((d) => d.weeklyPercent >= 50);

  const completedTopics = state.learningTopics.filter((t) => t.isCompleted).length;
  const speakingCount = state.speakingSessions.length;
  const journalCount = state.journals.length;
  const avgGoalProgress =
    state.goals.length > 0
      ? state.goals.reduce((acc, g) => acc + g.progress, 0) / state.goals.length
      : 0;

  const learningEngagement = Math.min(100, (completedTopics + speakingCount) * 15);
  const reflectionEngagement = Math.min(100, journalCount * 20);
  const overallScore = Math.round(
    weeklyPercent * 0.5 + avgGoalProgress * 0.2 + learningEngagement * 0.15 + reflectionEngagement * 0.15
  );

  // Weighted Mastery XP (rewards reflection, learning, and technical progress more than raw clicks)
  const baseXp =
    state.activityLogs.filter((l) => l.status === 'completed').length * 10 +
    completedTopics * 30 +
    speakingCount * 25 +
    journalCount * 25 +
    state.technicalLearning.filter((t) => t.status === 'completed').length * 25;
  const masteryXp = equilibriumUnlocked ? Math.round(baseXp * 1.15) : baseXp;

  const level = Math.floor(masteryXp / 150) + 1;
  const levelProgress = Math.round(((masteryXp % 150) / 150) * 100);
  const levelTitle = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  // 3 Concentric Rings
  const ringHabitsPct = todayPercent;
  const todayTopicsDone = state.learningTopics.filter(
    (t) => t.scheduledDate === today && t.isCompleted
  ).length;
  const todaySpeakingDone = state.speakingSessions.filter((s) => s.sessionDate === today).length;
  const ringLearningPct = Math.min(100, (todayTopicsDone + todaySpeakingDone) * 50);
  const physicalDim = dimensionMetrics.find((d) => d.dimensionId === 'physical');
  const todayWorkout = state.workoutLogs.some((w) => w.logDate === today);
  const ringPhysicalPct = todayWorkout
    ? Math.max(physicalDim?.todayPercent || 0, 75)
    : physicalDim?.todayPercent || 0;

  const sortedByWeekly = [...dimensionMetrics].sort((a, b) => b.weeklyPercent - a.weeklyPercent);
  const strongestDimension = sortedByWeekly[0] ?? null;
  const weakestDimension = sortedByWeekly[sortedByWeekly.length - 1] ?? null;

  const consistencyTrend = [...past7].reverse().map((dt) => {
    let done = 0;
    let total = 0;
    for (const h of activeHabits) {
      const st = logLookup.get(`${h.id}::${dt}`);
      if (st !== 'skipped') {
        total += 1;
        if (st === 'completed') done += 1;
      }
    }
    const dObj = new Date(`${dt}T12:00:00`);
    return {
      date: dt,
      label: dObj.toLocaleDateString('en-US', { weekday: 'short' }),
      completion: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  });

  const heatmap30: HeatmapDay[] = [...past30].reverse().map((dt) => {
    let done = 0;
    let total = 0;
    for (const h of activeHabits) {
      const st = logLookup.get(`${h.id}::${dt}`);
      if (st !== 'skipped') {
        total += 1;
        if (st === 'completed') done += 1;
      }
    }
    const completion = total > 0 ? Math.round((done / total) * 100) : 0;
    const levelVal: 0 | 1 | 2 | 3 | 4 =
      completion === 0 ? 0 : completion < 30 ? 1 : completion < 60 ? 2 : completion < 85 ? 3 : 4;
    return { date: dt, completion, level: levelVal };
  });

  return {
    todayCompletedCount,
    todayTotalCount,
    todayPercent,
    weeklyPercent,
    monthlyPercent,
    currentStreak,
    personalBestStreak: bestStreak,
    streakShields,
    equilibriumUnlocked,
    overallScore,
    masteryXp,
    level,
    levelTitle,
    levelProgress,
    ringHabitsPct,
    ringLearningPct,
    ringPhysicalPct,
    dimensionMetrics,
    strongestDimension,
    weakestDimension,
    consistencyTrend,
    heatmap30,
  };
}

export function evaluateNewAchievements(state: EgoStoreState, metrics: EgoDashboardMetrics): Achievement[] {
  const existingKeys = new Set(state.achievements.map((a) => a.badgeKey));
  const unlocked: Achievement[] = [];
  const now = new Date().toISOString();

  const totalCompleted = state.activityLogs.filter((l) => l.status === 'completed').length;
  const completedTopics = state.learningTopics.filter((t) => t.isCompleted).length;
  const techDone = state.technicalLearning.filter((t) => t.status === 'completed').length;

  const checks: Record<string, boolean> = {
    first_step: totalCompleted >= 1,
    streak_3: metrics.personalBestStreak >= 3,
    streak_7: metrics.personalBestStreak >= 7,
    streak_30: metrics.personalBestStreak >= 30,
    curious_mind: completedTopics >= 3,
    articulate_voice: state.speakingSessions.length >= 3,
    deep_reflector: state.journals.length >= 5,
    builder_mindset: techDone >= 5,
  };

  for (const def of ACHIEVEMENT_DEFINITIONS) {
    if (!existingKeys.has(def.key) && checks[def.key]) {
      unlocked.push({
        id: `ach-${def.key}`,
        badgeKey: def.key,
        title: def.title,
        description: def.description,
        unlockedAt: now,
      });
    }
  }

  return unlocked;
}
