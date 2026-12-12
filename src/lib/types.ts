export type DimensionId =
  | 'mental'
  | 'communication'
  | 'physical'
  | 'intellectual'
  | 'career'
  | 'emotional'
  | 'personality'
  | 'exploration';

export interface Dimension {
  id: DimensionId;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  iconName: string;
}

export type HabitFrequency = 'daily' | 'weekdays' | '3x_week' | 'weekly';
export type ActivityStatus = 'completed' | 'skipped' | 'pending';

export interface Habit {
  id: string;
  dimensionId: DimensionId;
  title: string;
  frequency: HabitFrequency;
  reminderTime?: string;
  isDefault?: boolean;
  isArchived?: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface DailyActivityLog {
  id: string;
  habitId: string;
  logDate: string; // YYYY-MM-DD
  status: ActivityStatus;
  notes: string;
  completedAt?: string;
  updatedAt: string;
}

export type GoalHorizon = 'daily' | 'weekly' | 'monthly' | '90_day';
export type GoalStatus = 'active' | 'completed' | 'paused';

export interface Goal {
  id: string;
  title: string;
  description: string;
  dimensionId: DimensionId;
  horizon: GoalHorizon;
  startDate: string;
  targetDate: string;
  progress: number;
  status: GoalStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type MoodType = 'energized' | 'grounded' | 'focused' | 'reflective' | 'challenged' | 'grateful';

export interface JournalEntry {
  id: string;
  entryDate: string;
  mood: MoodType;
  tags: string[];
  learnedToday: string;
  madeHappy: string;
  challengedMe: string;
  whereImproved: string;
  doDifferently: string;
  freeNotes: string;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LearningTopic {
  id: string;
  scheduledDate: string;
  dayOfWeek: string;
  subject: string;
  title: string;
  whatILearned: string;
  interestingFacts: [string, string, string];
  personalOpinion: string;
  realWorldExample: string;
  conversationQuestions: [string, string];
  exploreQuestions: string;
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VocabularyEntry {
  id: string;
  word: string;
  meaning: string;
  pronunciationNote: string;
  exampleSentence: string;
  learnedDate: string;
  createdAt: string;
}

export type SpeakingExerciseType = 'daily_prompt' | 'storytelling' | 'prep' | 'presentation';

export interface SpeakingSession {
  id: string;
  sessionDate: string;
  exerciseType: SpeakingExerciseType;
  prompt: string;
  durationSeconds: number;
  audioDataUrl?: string;
  tags?: string[];
  notes: string;
  createdAt: string;
}

export type CareerCategory =
  | 'Programming'
  | 'Data Structures and Algorithms'
  | 'Mathematics'
  | 'Machine Learning'
  | 'Deep Learning'
  | 'Generative AI'
  | 'LLMs and RAG'
  | 'Agentic AI'
  | 'Projects'
  | 'Interview preparation';

export type TechnicalItemType = 'goal' | 'topic' | 'coding_problem' | 'project' | 'interview';
export type TechnicalStatus = 'planned' | 'in_progress' | 'completed';

export interface TechnicalLearningItem {
  id: string;
  category: CareerCategory;
  itemType: TechnicalItemType;
  title: string;
  status: TechnicalStatus;
  difficulty?: 'easy' | 'medium' | 'hard';
  githubUrl?: string;
  notes: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutLog {
  id: string;
  logDate: string;
  workoutType: string;
  durationMinutes: number;
  steps: number;
  waterMl: number;
  sleepHours: number;
  notes: string;
  createdAt: string;
}

export interface ReviewEntry {
  id: string;
  reviewType: 'weekly' | 'monthly';
  periodStart: string;
  periodEnd: string;
  dimensionRatings: Record<DimensionId, number>;
  reflections: string;
  achievements: string;
  focusAreas: string;
  createdAt: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  badgeKey: string;
  title: string;
  description: string;
  unlockedAt: string;
}

export interface NotificationPreferences {
  dailyActivities: boolean;
  dailyTime: string;
  learningTopics: boolean;
  learningTime: string;
  speakingExercises: boolean;
  speakingTime: string;
  weeklyReview: boolean;
  weeklyDay: string;
  monthlyReview: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  timezone: string;
  theme: 'light' | 'dark' | 'system';
  notificationPreferences: NotificationPreferences;
}

export interface SyncMutation {
  id: string;
  table: string;
  action: 'upsert' | 'delete';
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface EgoStoreState {
  profile: UserProfile;
  habits: Habit[];
  activityLogs: DailyActivityLog[];
  goals: Goal[];
  journals: JournalEntry[];
  learningTopics: LearningTopic[];
  vocabulary: VocabularyEntry[];
  speakingSessions: SpeakingSession[];
  technicalLearning: TechnicalLearningItem[];
  workoutLogs: WorkoutLog[];
  reviews: ReviewEntry[];
  achievements: Achievement[];
  syncQueue: SyncMutation[];
}
