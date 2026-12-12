import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import {
  CURIOSITY_SCHEDULE,
  DEFAULT_HABITS_SEED,
  DEFAULT_NOTIFICATION_PREFERENCES,
} from './constants';
import { getFirebaseDb } from './firebase/client';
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

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export async function flushSyncQueueToFirestore(
  state: EgoStoreState,
  userId: string
): Promise<EgoStoreState> {
  const db = getFirebaseDb();
  if (!db || state.syncQueue.length === 0) return state;

  const remaining = [];
  for (const mutation of state.syncQueue) {
    try {
      const docId = String(mutation.payload.id || mutation.id);
      const ref =
        mutation.table === 'profiles'
          ? doc(db, 'users', userId, 'profile', 'main')
          : doc(db, 'users', userId, mutation.table, docId);

      if (mutation.action === 'upsert') {
        await setDoc(ref, stripUndefined({ ...mutation.payload, user_id: userId }), { merge: true });
      } else if (mutation.action === 'delete') {
        await deleteDoc(ref);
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
 * Pulls all user-owned records from Firestore under users/{userId}/...
 * and merges them with local state.
 */
export async function pullStateFromFirestore(
  userId: string,
  localState: EgoStoreState
): Promise<EgoStoreState> {
  const db = getFirebaseDb();
  if (!db) return localState;

  const [
    profileSnap,
    habitsSnap,
    logsSnap,
    goalsSnap,
    journalsSnap,
    topicsSnap,
    vocabSnap,
    speakingSnap,
    techSnap,
    workoutsSnap,
    reviewsSnap,
    achievementsSnap,
  ] = await Promise.all([
    getDoc(doc(db, 'users', userId, 'profile', 'main')),
    getDocs(collection(db, 'users', userId, 'habits')),
    getDocs(collection(db, 'users', userId, 'daily_activity_logs')),
    getDocs(collection(db, 'users', userId, 'goals')),
    getDocs(collection(db, 'users', userId, 'journals')),
    getDocs(collection(db, 'users', userId, 'learning_topics')),
    getDocs(collection(db, 'users', userId, 'vocabulary')),
    getDocs(collection(db, 'users', userId, 'speaking_sessions')),
    getDocs(collection(db, 'users', userId, 'technical_learning')),
    getDocs(collection(db, 'users', userId, 'workout_logs')),
    getDocs(collection(db, 'users', userId, 'reviews')),
    getDocs(collection(db, 'users', userId, 'achievements')),
  ]);

  const remoteProfile = profileSnap.exists() ? (profileSnap.data() as Record<string, unknown>) : null;
  const profile = remoteProfile
    ? {
        ...localState.profile,
        id: userId,
        email: (remoteProfile.email as string) ?? localState.profile.email,
        fullName: (remoteProfile.full_name as string) ?? localState.profile.fullName,
        timezone: (remoteProfile.timezone as string) ?? localState.profile.timezone,
        theme: ((remoteProfile.theme as 'light' | 'dark' | 'system') ?? localState.profile.theme),
        notificationPreferences: {
          ...localState.profile.notificationPreferences,
          ...((remoteProfile.notification_preferences as Record<string, unknown>) || {}),
        },
      }
    : { ...localState.profile, id: userId };

  const remoteHabits: Habit[] = habitsSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      dimensionId: row.dimension_id as DimensionId,
      title: String(row.title),
      frequency: row.frequency as Habit['frequency'],
      reminderTime: (row.reminder_time as string) || undefined,
      isDefault: Boolean(row.is_default),
      isArchived: Boolean(row.is_archived),
      sortOrder: Number(row.sort_order ?? 0),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const remoteLogs: DailyActivityLog[] = logsSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      habitId: String(row.habit_id),
      logDate: String(row.log_date),
      status: row.status as DailyActivityLog['status'],
      notes: String(row.notes || ''),
      completedAt: (row.completed_at as string) || undefined,
      updatedAt: String(row.updated_at),
    }));

  const remoteGoals: Goal[] = goalsSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      title: String(row.title),
      description: String(row.description || ''),
      dimensionId: row.dimension_id as DimensionId,
      horizon: row.horizon as Goal['horizon'],
      startDate: String(row.start_date),
      targetDate: String(row.target_date),
      progress: Number(row.progress ?? 0),
      status: row.status as Goal['status'],
      notes: String(row.notes || ''),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }));

  const remoteJournals: JournalEntry[] = journalsSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      entryDate: String(row.entry_date),
      mood: (row.mood as MoodType) || 'grounded',
      tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
      learnedToday: String(row.learned_today || ''),
      madeHappy: String(row.made_happy || ''),
      challengedMe: String(row.challenged_me || ''),
      whereImproved: String(row.where_improved || ''),
      doDifferently: String(row.do_differently || ''),
      freeNotes: String(row.free_notes || ''),
      isPrivate: row.is_private !== undefined ? Boolean(row.is_private) : true,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }));

  const remoteTopics: LearningTopic[] = topicsSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => {
      const facts = Array.isArray(row.interesting_facts) ? (row.interesting_facts as string[]) : [];
      const questions = Array.isArray(row.conversation_questions)
        ? (row.conversation_questions as string[])
        : [];
      return {
        id: String(row.id),
        scheduledDate: String(row.scheduled_date),
        dayOfWeek: String(row.day_of_week),
        subject: String(row.subject),
        title: String(row.title),
        whatILearned: String(row.what_i_learned || ''),
        interestingFacts: [facts[0] || '', facts[1] || '', facts[2] || ''],
        personalOpinion: String(row.personal_opinion || ''),
        realWorldExample: String(row.real_world_example || ''),
        conversationQuestions: [questions[0] || '', questions[1] || ''],
        exploreQuestions: String(row.explore_questions || ''),
        isCompleted: Boolean(row.is_completed),
        completedAt: (row.completed_at as string) || undefined,
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
      };
    });

  const remoteVocab: VocabularyEntry[] = vocabSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      word: String(row.word),
      meaning: String(row.meaning),
      pronunciationNote: String(row.pronunciation_note || ''),
      exampleSentence: String(row.example_sentence || ''),
      learnedDate: String(row.learned_date),
      createdAt: String(row.created_at),
    }));

  const remoteSpeaking: SpeakingSession[] = speakingSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      sessionDate: String(row.session_date),
      exerciseType: row.exercise_type as SpeakingSession['exerciseType'],
      prompt: String(row.prompt),
      durationSeconds: Number(row.duration_seconds ?? 0),
      audioDataUrl: (row.audio_url as string) || undefined,
      notes: String(row.notes || ''),
      createdAt: String(row.created_at),
    }));

  const remoteTech: TechnicalLearningItem[] = techSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      category: row.category as TechnicalLearningItem['category'],
      itemType: row.item_type as TechnicalLearningItem['itemType'],
      title: String(row.title),
      status: row.status as TechnicalLearningItem['status'],
      difficulty: (row.difficulty as TechnicalLearningItem['difficulty']) || undefined,
      githubUrl: (row.github_url as string) || undefined,
      notes: String(row.notes || ''),
      completedAt: (row.completed_at as string) || undefined,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }));

  const remoteWorkouts: WorkoutLog[] = workoutsSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      logDate: String(row.log_date),
      workoutType: String(row.workout_type),
      durationMinutes: Number(row.duration_minutes ?? 0),
      steps: Number(row.steps ?? 0),
      waterMl: Number(row.water_ml ?? 0),
      sleepHours: Number(row.sleep_hours ?? 7.5),
      notes: String(row.notes || ''),
      createdAt: String(row.created_at),
    }));

  const remoteReviews: ReviewEntry[] = reviewsSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      reviewType: row.review_type as ReviewEntry['reviewType'],
      periodStart: String(row.period_start),
      periodEnd: String(row.period_end),
      dimensionRatings: (row.dimension_ratings as Record<DimensionId, number>) || {},
      reflections: String(row.reflections || ''),
      achievements: String(row.achievements || ''),
      focusAreas: String(row.focus_areas || ''),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }));

  const remoteAchievements: Achievement[] = achievementsSnap.docs
    .map((d) => d.data() as Record<string, unknown>)
    .map((row) => ({
      id: String(row.id),
      badgeKey: String(row.badge_key),
      title: String(row.title),
      description: String(row.description),
      unlockedAt: String(row.unlocked_at),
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
