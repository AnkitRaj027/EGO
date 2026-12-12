import {
  CURIOSITY_SCHEDULE,
  DEFAULT_HABITS_SEED,
  DEFAULT_NOTIFICATION_PREFERENCES,
} from './constants';
import { createClient } from './supabase/client';
import {
  Achievement,
  DailyActivityLog,
  DimensionId,
  EgoStoreState,
  Goal,
  Habit,
  JournalEntry,
  LearningTopic,
  MoodType,
  ReviewEntry,
  SpeakingSession,
  TechnicalLearningItem,
  VocabularyEntry,
  WorkoutLog,
} from './types';
import { getTodayISO } from './utils';

const STORAGE_KEY = 'ego_os_store_v1';

export function createInitialCuriosityTopic(date = new Date()): LearningTopic {
  const dayNum = date.getDay();
  const sched = CURIOSITY_SCHEDULE[dayNum];
  const now = new Date().toISOString();
  const dateStr = getTodayISO(date);
  return {
    id: `topic-${dateStr}`,
    scheduledDate: dateStr,
    dayOfWeek: sched.day,
    subject: sched.subject,
    title: `${sched.subject}: Today's Exploration`,
    whatILearned: '',
    interestingFacts: ['', '', ''],
    personalOpinion: '',
    realWorldExample: '',
    conversationQuestions: ['', ''],
    exploreQuestions: '',
    isCompleted: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function createDefaultState(): EgoStoreState {
  const now = new Date().toISOString();
  return {
    profile: {
      id: 'local-ankit',
      email: '',
      fullName: 'Ankit',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
      theme: 'system',
      notificationPreferences: DEFAULT_NOTIFICATION_PREFERENCES,
    },
    habits: DEFAULT_HABITS_SEED.map((h) => ({
      ...h,
      createdAt: now,
      updatedAt: now,
    })),
    activityLogs: [],
    goals: [],
    journals: [],
    learningTopics: [createInitialCuriosityTopic()],
    vocabulary: [],
    speakingSessions: [],
    technicalLearning: [],
    workoutLogs: [],
    reviews: [],
    achievements: [],
    syncQueue: [],
  };
}

export function loadLocalState(): EgoStoreState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDefaultState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<EgoStoreState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      profile: {
        ...defaults.profile,
        ...(parsed.profile || {}),
        notificationPreferences: {
          ...defaults.profile.notificationPreferences,
          ...(parsed.profile?.notificationPreferences || {}),
        },
      },
      habits: parsed.habits && parsed.habits.length > 0 ? parsed.habits : defaults.habits,
      learningTopics:
        parsed.learningTopics && parsed.learningTopics.length > 0
          ? parsed.learningTopics
          : defaults.learningTopics,
      syncQueue: parsed.syncQueue || [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveLocalState(state: EgoStoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota gracefully
  }
}

export async function flushSyncQueueToSupabase(state: EgoStoreState, userId: string): Promise<EgoStoreState> {
  const supabase = createClient();
  if (!supabase || state.syncQueue.length === 0) return state;

  const remaining = [];
  for (const mutation of state.syncQueue) {
    try {
      if (mutation.action === 'upsert') {
        const { error } = await supabase
          .from(mutation.table)
          .upsert({ ...mutation.payload, user_id: userId });
        if (error) remaining.push(mutation);
      } else if (mutation.action === 'delete') {
        const { error } = await supabase
          .from(mutation.table)
          .delete()
          .eq('id', mutation.payload.id as string)
          .eq('user_id', userId);
        if (error) remaining.push(mutation);
      }
    } catch {
      remaining.push(mutation);
    }
  }

  return {
    ...state,
    syncQueue: remaining,
  };
}

function mergeByKey<T>(localItems: T[], remoteItems: T[], getKey: (item: T) => string): T[] {
  const map = new Map<string, T>();
  for (const item of localItems) {
    map.set(getKey(item), item);
  }
  for (const item of remoteItems) {
    map.set(getKey(item), item);
  }
  return Array.from(map.values());
}

/**
 * Pulls all user-owned records from Supabase and merges them with local state
 * (remote records take precedence on matching keys while preserving unsynced local items).
 */
export async function pullStateFromSupabase(
  userId: string,
  localState: EgoStoreState
): Promise<EgoStoreState> {
  const supabase = createClient();
  if (!supabase) return localState;

  const [
    profileRes,
    habitsRes,
    logsRes,
    goalsRes,
    journalsRes,
    topicsRes,
    vocabRes,
    speakingRes,
    techRes,
    workoutsRes,
    reviewsRes,
    achievementsRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('habits').select('*').eq('user_id', userId).order('sort_order', { ascending: true }),
    supabase.from('daily_activity_logs').select('*').eq('user_id', userId),
    supabase.from('goals').select('*').eq('user_id', userId),
    supabase.from('journals').select('*').eq('user_id', userId),
    supabase.from('learning_topics').select('*').eq('user_id', userId),
    supabase.from('vocabulary').select('*').eq('user_id', userId),
    supabase.from('speaking_sessions').select('*').eq('user_id', userId),
    supabase.from('technical_learning').select('*').eq('user_id', userId),
    supabase.from('workout_logs').select('*').eq('user_id', userId),
    supabase.from('reviews').select('*').eq('user_id', userId),
    supabase.from('achievements').select('*').eq('user_id', userId),
  ]);

  const remoteProfile = profileRes.data;
  const profile = remoteProfile
    ? {
        ...localState.profile,
        id: remoteProfile.id || userId,
        email: remoteProfile.email ?? localState.profile.email,
        fullName: remoteProfile.full_name ?? localState.profile.fullName,
        timezone: remoteProfile.timezone ?? localState.profile.timezone,
        theme: (remoteProfile.theme as 'light' | 'dark' | 'system') ?? localState.profile.theme,
        notificationPreferences: {
          ...localState.profile.notificationPreferences,
          ...(remoteProfile.notification_preferences || {}),
        },
      }
    : { ...localState.profile, id: userId };

  const remoteHabits: Habit[] = (habitsRes.data || []).map((row) => ({
    id: row.id,
    dimensionId: row.dimension_id as DimensionId,
    title: row.title,
    frequency: row.frequency,
    reminderTime: row.reminder_time || undefined,
    isDefault: Boolean(row.is_default),
    isArchived: Boolean(row.is_archived),
    sortOrder: row.sort_order ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const remoteLogs: DailyActivityLog[] = (logsRes.data || []).map((row) => ({
    id: row.id,
    habitId: row.habit_id,
    logDate: row.log_date,
    status: row.status,
    notes: row.notes || '',
    completedAt: row.completed_at || undefined,
    updatedAt: row.updated_at,
  }));

  const remoteGoals: Goal[] = (goalsRes.data || []).map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description || '',
    dimensionId: row.dimension_id as DimensionId,
    horizon: row.horizon,
    startDate: row.start_date,
    targetDate: row.target_date,
    progress: row.progress ?? 0,
    status: row.status,
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const remoteJournals: JournalEntry[] = (journalsRes.data || []).map((row) => ({
    id: row.id,
    entryDate: row.entry_date,
    mood: (row.mood as MoodType) || 'grounded',
    tags: Array.isArray(row.tags) ? row.tags : [],
    learnedToday: row.learned_today || '',
    madeHappy: row.made_happy || '',
    challengedMe: row.challenged_me || '',
    whereImproved: row.where_improved || '',
    doDifferently: row.do_differently || '',
    freeNotes: row.free_notes || '',
    isPrivate: row.is_private ?? true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const remoteTopics: LearningTopic[] = (topicsRes.data || []).map((row) => {
    const facts = Array.isArray(row.interesting_facts) ? row.interesting_facts : [];
    const questions = Array.isArray(row.conversation_questions) ? row.conversation_questions : [];
    return {
      id: row.id,
      scheduledDate: row.scheduled_date,
      dayOfWeek: row.day_of_week,
      subject: row.subject,
      title: row.title,
      whatILearned: row.what_i_learned || '',
      interestingFacts: [facts[0] || '', facts[1] || '', facts[2] || ''],
      personalOpinion: row.personal_opinion || '',
      realWorldExample: row.real_world_example || '',
      conversationQuestions: [questions[0] || '', questions[1] || ''],
      exploreQuestions: row.explore_questions || '',
      isCompleted: Boolean(row.is_completed),
      completedAt: row.completed_at || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  });

  const remoteVocab: VocabularyEntry[] = (vocabRes.data || []).map((row) => ({
    id: row.id,
    word: row.word,
    meaning: row.meaning,
    pronunciationNote: row.pronunciation_note || '',
    exampleSentence: row.example_sentence || '',
    learnedDate: row.learned_date,
    createdAt: row.created_at,
  }));

  const remoteSpeaking: SpeakingSession[] = (speakingRes.data || []).map((row) => ({
    id: row.id,
    sessionDate: row.session_date,
    exerciseType: row.exercise_type,
    prompt: row.prompt,
    durationSeconds: row.duration_seconds ?? 0,
    audioDataUrl: row.audio_url || undefined,
    notes: row.notes || '',
    createdAt: row.created_at,
  }));

  const remoteTech: TechnicalLearningItem[] = (techRes.data || []).map((row) => ({
    id: row.id,
    category: row.category,
    itemType: row.item_type,
    title: row.title,
    status: row.status,
    difficulty: row.difficulty || undefined,
    githubUrl: row.github_url || undefined,
    notes: row.notes || '',
    completedAt: row.completed_at || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const remoteWorkouts: WorkoutLog[] = (workoutsRes.data || []).map((row) => ({
    id: row.id,
    logDate: row.log_date,
    workoutType: row.workout_type,
    durationMinutes: row.duration_minutes ?? 0,
    steps: row.steps ?? 0,
    waterMl: row.water_ml ?? 0,
    sleepHours: Number(row.sleep_hours ?? 7.5),
    notes: row.notes || '',
    createdAt: row.created_at,
  }));

  const remoteReviews: ReviewEntry[] = (reviewsRes.data || []).map((row) => ({
    id: row.id,
    reviewType: row.review_type,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    dimensionRatings: row.dimension_ratings || {},
    reflections: row.reflections || '',
    achievements: row.achievements || '',
    focusAreas: row.focus_areas || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const remoteAchievements: Achievement[] = (achievementsRes.data || []).map((row) => ({
    id: row.id,
    badgeKey: row.badge_key,
    title: row.title,
    description: row.description,
    unlockedAt: row.unlocked_at,
  }));

  return {
    ...localState,
    profile,
    habits: remoteHabits.length > 0 ? mergeByKey(localState.habits, remoteHabits, (h) => h.id) : localState.habits,
    activityLogs: mergeByKey(
      localState.activityLogs,
      remoteLogs,
      (l) => `${l.habitId}::${l.logDate}`
    ),
    goals: mergeByKey(localState.goals, remoteGoals, (g) => g.id),
    journals: mergeByKey(localState.journals, remoteJournals, (j) => j.id),
    learningTopics: mergeByKey(localState.learningTopics, remoteTopics, (t) => t.id),
    vocabulary: mergeByKey(localState.vocabulary, remoteVocab, (v) => v.id),
    speakingSessions: mergeByKey(localState.speakingSessions, remoteSpeaking, (s) => s.id),
    technicalLearning: mergeByKey(localState.technicalLearning, remoteTech, (t) => t.id),
    workoutLogs: mergeByKey(localState.workoutLogs, remoteWorkouts, (w) => w.id),
    reviews: mergeByKey(localState.reviews, remoteReviews, (r) => r.id),
    achievements: mergeByKey(localState.achievements, remoteAchievements, (a) => a.badgeKey),
  };
}

export function exportStateAsJSON(state: EgoStoreState): string {
  return JSON.stringify(state, null, 2);
}

export function exportActivityLogsAsCSV(state: EgoStoreState): string {
  const habitMap = new Map(state.habits.map((h) => [h.id, h]));
  const header = ['Date', 'Dimension', 'Activity', 'Status', 'Notes', 'Completed At'];
  const rows = state.activityLogs.map((log) => {
    const habit = habitMap.get(log.habitId);
    const cols = [
      log.logDate,
      habit?.dimensionId || '',
      habit?.title || log.habitId,
      log.status,
      (log.notes || '').replace(/"/g, '""'),
      log.completedAt || '',
    ];
    return cols.map((c) => `"${c}"`).join(',');
  });
  return [header.join(','), ...rows].join('\n');
}
