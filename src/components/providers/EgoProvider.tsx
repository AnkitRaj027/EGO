'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getRedirectResult, onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { computeDashboardMetrics, EgoDashboardMetrics, evaluateNewAchievements } from '@/lib/analytics';
import { getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase/client';
import {
  createDefaultState,
  createInitialCuriosityTopic,
  flushSyncQueueToFirestore,
  loadLocalState,
  pullStateFromFirestore,
  saveLocalState,
} from '@/lib/storage';
import {
  ActivityStatus,
  DailyActivityLog,
  DimensionId,
  EgoStoreState,
  Goal,
  Habit,
  HabitFrequency,
  JournalEntry,
  LearningTopic,
  ReviewEntry,
  SpeakingSession,
  TechnicalLearningItem,
  UserProfile,
  VocabularyEntry,
  WorkoutLog,
} from '@/lib/types';
import { generateId, getTodayISO } from '@/lib/utils';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface EgoContextValue {
  state: EgoStoreState;
  metrics: EgoDashboardMetrics;
  isOnline: boolean;
  isAuthenticated: boolean;
  isReady: boolean;
  isSyncing: boolean;
  supabaseReady: boolean;
  canInstallPwa: boolean;
  triggerInstallPwa: () => Promise<void>;
  toastMessage: string | null;
  notify: (msg: string) => void;
  setActivityStatus: (habitId: string, status: ActivityStatus, date?: string, notes?: string) => void;
  updateActivityNotes: (habitId: string, notes: string, date?: string) => void;
  addHabit: (input: { dimensionId: DimensionId; title: string; frequency: HabitFrequency; reminderTime?: string }) => void;
  updateHabit: (habitId: string, patch: Partial<Pick<Habit, 'title' | 'frequency' | 'reminderTime' | 'isArchived'>>) => void;
  deleteHabit: (habitId: string) => void;
  upsertLearningTopic: (topic: LearningTopic) => void;
  toggleTopicCompleted: (topicId: string) => void;
  addVocabulary: (entry: Omit<VocabularyEntry, 'id' | 'createdAt'>) => void;
  deleteVocabulary: (id: string) => void;
  addSpeakingSession: (session: Omit<SpeakingSession, 'id' | 'createdAt'>) => void;
  addTechnicalItem: (item: Omit<TechnicalLearningItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTechnicalItem: (id: string, patch: Partial<TechnicalLearningItem>) => void;
  deleteTechnicalItem: (id: string) => void;
  addWorkoutLog: (log: Omit<WorkoutLog, 'id' | 'createdAt'>) => void;
  upsertJournal: (entry: Omit<JournalEntry, 'createdAt' | 'updatedAt'>) => void;
  upsertGoal: (goal: Omit<Goal, 'createdAt' | 'updatedAt'>) => void;
  deleteGoal: (id: string) => void;
  upsertReview: (review: Omit<ReviewEntry, 'createdAt' | 'updatedAt'>) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  signOut: () => Promise<void>;
}

const EgoContext = createContext<EgoContextValue | null>(null);

export function EgoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<EgoStoreState>(() => createDefaultState());
  const [hasHydrated, setHasHydrated] = useState(false);
  const [authResolved, setAuthResolved] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const pulledUserRef = useRef<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const supabaseReady = isFirebaseConfigured();

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Hydrate from localStorage after mount to avoid SSR/client hydration mismatches,
  // and ensure today's Curiosity Hub topic exists
  useEffect(() => {
    const loaded = loadLocalState();
    const today = getTodayISO();
    const hasToday = loaded.learningTopics.some((t) => t.scheduledDate === today);
    const hydratedState = hasToday
      ? loaded
      : {
          ...loaded,
          learningTopics: [createInitialCuriosityTopic(), ...loaded.learningTopics],
        };
    setState(hydratedState);
    setHasHydrated(true);
  }, []);

  // Persist locally & evaluate achievements
  useEffect(() => {
    if (!hasHydrated) return;
    const currentMetrics = computeDashboardMetrics(state);
    const newlyUnlocked = evaluateNewAchievements(state, currentMetrics);
    if (newlyUnlocked.length > 0) {
      setState((prev) => ({
        ...prev,
        achievements: [...prev.achievements, ...newlyUnlocked],
      }));
      notify(`Milestone unlocked: ${newlyUnlocked[0].title}`);
      return;
    }
    saveLocalState(state);
  }, [state, notify, hasHydrated]);

  // Apply theme
  useEffect(() => {
    const root = document.documentElement;
    const theme = state.profile.theme;
    const apply = (dark: boolean) => {
      root.classList.toggle('dark', dark);
    };

    if (theme === 'dark') {
      apply(true);
    } else if (theme === 'light') {
      apply(false);
    } else {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      apply(mq.matches);
      const listener = (e: MediaQueryListEvent) => apply(e.matches);
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    }
  }, [state.profile.theme]);

  // Register PWA Service Worker & Install Prompt
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthResolved(true);
      return;
    }

    getRedirectResult(auth).catch(() => {});

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserId(user?.uid ?? null);
      setAuthResolved(true);
      if (user) {
        setState((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            id: user.uid,
            email: user.email || prev.profile.email,
            fullName: prev.profile.fullName || user.displayName || '',
          },
        }));
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Pull remote state from Firestore once per signed-in user session
  useEffect(() => {
    if (!hasHydrated || !isOnline || !userId) {
      if (!userId) pulledUserRef.current = null;
      return;
    }
    if (pulledUserRef.current === userId) return;
    pulledUserRef.current = userId;

    let active = true;
    setIsSyncing(true);
    (async () => {
      try {
        const flushed =
          state.syncQueue.length > 0 ? await flushSyncQueueToFirestore(state, userId) : state;
        const merged = await pullStateFromFirestore(userId, flushed);
        if (active) {
          setState(merged);
        }
      } finally {
        if (active) setIsSyncing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [hasHydrated, isOnline, userId, state]);

  // Flush offline sync queue when online & authenticated
  useEffect(() => {
    if (!hasHydrated || !isOnline || !userId || state.syncQueue.length === 0) return;
    let active = true;
    setIsSyncing(true);
    flushSyncQueueToFirestore(state, userId)
      .then((updated) => {
        if (active && updated.syncQueue.length !== state.syncQueue.length) {
          setState(updated);
        }
      })
      .finally(() => {
        if (active) setIsSyncing(false);
      });
    return () => {
      active = false;
    };
  }, [hasHydrated, isOnline, userId, state]);

  const queueMutation = useCallback(
    (table: string, action: 'upsert' | 'delete', payload: Record<string, unknown>) => {
      if (!supabaseReady) return;
      setState((prev) => ({
        ...prev,
        syncQueue: [
          ...prev.syncQueue,
          {
            id: generateId('sync'),
            table,
            action,
            payload,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    },
    [supabaseReady]
  );

  const setActivityStatus = useCallback(
    (habitId: string, status: ActivityStatus, date = getTodayISO(), notes?: string) => {
      const now = new Date().toISOString();
      const id = `${habitId}::${date}`;
      setState((prev) => {
        const existingIdx = prev.activityLogs.findIndex(
          (l) => l.habitId === habitId && l.logDate === date
        );
        const existing = existingIdx >= 0 ? prev.activityLogs[existingIdx] : null;
        const nextLog: DailyActivityLog = {
          id: existing?.id || id,
          habitId,
          logDate: date,
          status,
          notes: notes !== undefined ? notes : existing?.notes || '',
          completedAt: status === 'completed' ? now : undefined,
          updatedAt: now,
        };
        const nextLogs = [...prev.activityLogs];
        if (existingIdx >= 0) {
          nextLogs[existingIdx] = nextLog;
        } else {
          nextLogs.push(nextLog);
        }
        return { ...prev, activityLogs: nextLogs };
      });
      queueMutation('daily_activity_logs', 'upsert', {
        id,
        habit_id: habitId,
        log_date: date,
        status,
        completed_at: status === 'completed' ? now : null,
        updated_at: now,
      });
    },
    [queueMutation]
  );

  const updateActivityNotes = useCallback(
    (habitId: string, notes: string, date = getTodayISO()) => {
      const now = new Date().toISOString();
      const id = `${habitId}::${date}`;
      setState((prev) => {
        const idx = prev.activityLogs.findIndex((l) => l.habitId === habitId && l.logDate === date);
        const nextLogs = [...prev.activityLogs];
        if (idx >= 0) {
          nextLogs[idx] = { ...nextLogs[idx], notes, updatedAt: now };
        } else {
          nextLogs.push({
            id,
            habitId,
            logDate: date,
            status: 'pending',
            notes,
            updatedAt: now,
          });
        }
        return { ...prev, activityLogs: nextLogs };
      });
      queueMutation('daily_activity_logs', 'upsert', {
        id,
        habit_id: habitId,
        log_date: date,
        notes,
        updated_at: now,
      });
    },
    [queueMutation]
  );

  const addHabit = useCallback(
    (input: { dimensionId: DimensionId; title: string; frequency: HabitFrequency; reminderTime?: string }) => {
      const now = new Date().toISOString();
      const habit: Habit = {
        id: generateId('hab'),
        dimensionId: input.dimensionId,
        title: input.title.trim(),
        frequency: input.frequency,
        reminderTime: input.reminderTime,
        isDefault: false,
        isArchived: false,
        sortOrder: 99,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({ ...prev, habits: [...prev.habits, habit] }));
      queueMutation('habits', 'upsert', {
        id: habit.id,
        dimension_id: habit.dimensionId,
        title: habit.title,
        frequency: habit.frequency,
        reminder_time: habit.reminderTime || null,
        is_default: false,
        is_archived: false,
        sort_order: habit.sortOrder,
      });
      notify('Activity added');
    },
    [queueMutation, notify]
  );

  const updateHabit = useCallback(
    (habitId: string, patch: Partial<Pick<Habit, 'title' | 'frequency' | 'reminderTime' | 'isArchived'>>) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => (h.id === habitId ? { ...h, ...patch, updatedAt: now } : h)),
      }));
      notify('Activity updated');
    },
    [notify]
  );

  const deleteHabit = useCallback(
    (habitId: string) => {
      setState((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== habitId),
      }));
      queueMutation('habits', 'delete', { id: habitId });
      notify('Activity removed');
    },
    [queueMutation, notify]
  );

  const upsertLearningTopic = useCallback(
    (topic: LearningTopic) => {
      const now = new Date().toISOString();
      const updated = { ...topic, updatedAt: now };
      setState((prev) => {
        const exists = prev.learningTopics.some((t) => t.id === topic.id);
        return {
          ...prev,
          learningTopics: exists
            ? prev.learningTopics.map((t) => (t.id === topic.id ? updated : t))
            : [updated, ...prev.learningTopics],
        };
      });
      notify('Learning topic saved');
    },
    [notify]
  );

  const toggleTopicCompleted = useCallback(
    (topicId: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        learningTopics: prev.learningTopics.map((t) =>
          t.id === topicId
            ? {
                ...t,
                isCompleted: !t.isCompleted,
                completedAt: !t.isCompleted ? now : undefined,
                updatedAt: now,
              }
            : t
        ),
      }));
    },
    []
  );

  const addVocabulary = useCallback(
    (entry: Omit<VocabularyEntry, 'id' | 'createdAt'>) => {
      const item: VocabularyEntry = {
        ...entry,
        id: generateId('vocab'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, vocabulary: [item, ...prev.vocabulary] }));
      notify('Word added to vocabulary journal');
    },
    [notify]
  );

  const deleteVocabulary = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      vocabulary: prev.vocabulary.filter((v) => v.id !== id),
    }));
  }, []);

  const addSpeakingSession = useCallback(
    (session: Omit<SpeakingSession, 'id' | 'createdAt'>) => {
      const item: SpeakingSession = {
        ...session,
        id: generateId('speak'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, speakingSessions: [item, ...prev.speakingSessions] }));
      notify('Speaking session saved');
    },
    [notify]
  );

  const addTechnicalItem = useCallback(
    (item: Omit<TechnicalLearningItem, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const next: TechnicalLearningItem = {
        ...item,
        id: generateId('tech'),
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({ ...prev, technicalLearning: [next, ...prev.technicalLearning] }));
      notify('Technical item added');
    },
    [notify]
  );

  const updateTechnicalItem = useCallback((id: string, patch: Partial<TechnicalLearningItem>) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      technicalLearning: prev.technicalLearning.map((t) =>
        t.id === id ? { ...t, ...patch, updatedAt: now } : t
      ),
    }));
  }, []);

  const deleteTechnicalItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      technicalLearning: prev.technicalLearning.filter((t) => t.id !== id),
    }));
  }, []);

  const addWorkoutLog = useCallback(
    (log: Omit<WorkoutLog, 'id' | 'createdAt'>) => {
      const item: WorkoutLog = {
        ...log,
        id: generateId('fit'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, workoutLogs: [item, ...prev.workoutLogs] }));
      notify('Physical log saved');
    },
    [notify]
  );

  const upsertJournal = useCallback(
    (entry: Omit<JournalEntry, 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const existing = prev.journals.find((j) => j.id === entry.id);
        const next: JournalEntry = {
          ...entry,
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        return {
          ...prev,
          journals: existing
            ? prev.journals.map((j) => (j.id === entry.id ? next : j))
            : [next, ...prev.journals],
        };
      });
      notify('Journal entry saved');
    },
    [notify]
  );

  const upsertGoal = useCallback(
    (goal: Omit<Goal, 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const existing = prev.goals.find((g) => g.id === goal.id);
        const next: Goal = {
          ...goal,
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        return {
          ...prev,
          goals: existing
            ? prev.goals.map((g) => (g.id === goal.id ? next : g))
            : [next, ...prev.goals],
        };
      });
      notify('Goal saved');
    },
    [notify]
  );

  const deleteGoal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
    }));
  }, []);

  const upsertReview = useCallback(
    (review: Omit<ReviewEntry, 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const existing = prev.reviews.find((r) => r.id === review.id);
        const next: ReviewEntry = {
          ...review,
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        return {
          ...prev,
          reviews: existing
            ? prev.reviews.map((r) => (r.id === review.id ? next : r))
            : [next, ...prev.reviews],
        };
      });
      notify('Review saved');
    },
    [notify]
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      const payload: Record<string, unknown> = { id: 'main', updated_at: now };
      if (patch.fullName !== undefined) payload.full_name = patch.fullName;
      if (patch.email !== undefined) payload.email = patch.email;
      if (patch.timezone !== undefined) payload.timezone = patch.timezone;
      if (patch.theme !== undefined) payload.theme = patch.theme;
      if (patch.notificationPreferences !== undefined) {
        payload.notification_preferences = patch.notificationPreferences;
      }
      queueMutation('profiles', 'upsert', payload);
      notify('Preferences updated');
    },
    [notify, queueMutation]
  );

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await firebaseSignOut(auth);
    }
    setUserId(null);
    notify('Signed out');
  }, [notify]);

  const triggerInstallPwa = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
      notify('EGO installed on your device');
    }
  }, [installPrompt, notify]);

  const metrics = useMemo(() => computeDashboardMetrics(state), [state]);

  return (
    <EgoContext.Provider
      value={{
        state,
        metrics,
        isOnline,
        isAuthenticated: Boolean(userId),
        isReady: hasHydrated && authResolved && !isSyncing,
        isSyncing,
        supabaseReady,
        canInstallPwa: Boolean(installPrompt),
        triggerInstallPwa,
        toastMessage,
        notify,
        setActivityStatus,
        updateActivityNotes,
        addHabit,
        updateHabit,
        deleteHabit,
        upsertLearningTopic,
        toggleTopicCompleted,
        addVocabulary,
        deleteVocabulary,
        addSpeakingSession,
        addTechnicalItem,
        updateTechnicalItem,
        deleteTechnicalItem,
        addWorkoutLog,
        upsertJournal,
        upsertGoal,
        deleteGoal,
        upsertReview,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </EgoContext.Provider>
  );
}

export function useEgo() {
  const ctx = useContext(EgoContext);
  if (!ctx) throw new Error('useEgo must be used inside EgoProvider');
  return ctx;
}
