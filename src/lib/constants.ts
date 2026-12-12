import { CareerCategory, Dimension, Habit, NotificationPreferences } from './types';

export const DIMENSIONS: Dimension[] = [
  {
    id: 'mental',
    name: 'Mental Strength',
    shortName: 'Mental',
    description: 'Clarity, resilience, mindfulness, and deliberate thought patterns.',
    accentColor: '#4F46E5',
    iconName: 'Brain',
  },
  {
    id: 'communication',
    name: 'Communication & Articulation',
    shortName: 'Communication',
    description: 'Clear speaking, active listening, vocabulary, and presence.',
    accentColor: '#0284C7',
    iconName: 'Mic',
  },
  {
    id: 'physical',
    name: 'Physical Development',
    shortName: 'Physical',
    description: 'Movement, nutrition, hydration, grooming, and restorative sleep.',
    accentColor: '#059669',
    iconName: 'Activity',
  },
  {
    id: 'intellectual',
    name: 'Intellectual Growth & General Knowledge',
    shortName: 'Intellectual',
    description: 'Daily curiosity, reading, synthesis, and breadth of mind.',
    accentColor: '#D97706',
    iconName: 'BookOpen',
  },
  {
    id: 'career',
    name: 'Career & Technical Excellence',
    shortName: 'Career',
    description: 'Deep engineering skill, problem solving, and consistent shipping.',
    accentColor: '#2563EB',
    iconName: 'Code2',
  },
  {
    id: 'emotional',
    name: 'Emotional Intelligence',
    shortName: 'Emotional',
    description: 'Self-awareness, empathy, and composed responses.',
    accentColor: '#DB2777',
    iconName: 'Heart',
  },
  {
    id: 'personality',
    name: 'Personality & Social Presence',
    shortName: 'Personality',
    description: 'Posture, courage outside comfort zones, and intentional leisure.',
    accentColor: '#7C3AED',
    iconName: 'Sparkles',
  },
  {
    id: 'exploration',
    name: 'Life Experiences & Exploration',
    shortName: 'Exploration',
    description: 'Novel places, perspectives, and memorable real-world experiences.',
    accentColor: '#0D9488',
    iconName: 'Compass',
  },
];

export const DEFAULT_HABITS_SEED: Omit<Habit, 'createdAt' | 'updatedAt'>[] = [
  // Mental Strength
  { id: 'hab-mental-1', dimensionId: 'mental', title: '5-minute journaling', frequency: 'daily', isDefault: true, sortOrder: 1 },
  { id: 'hab-mental-2', dimensionId: 'mental', title: 'Mindfulness or quiet reflection', frequency: 'daily', isDefault: true, sortOrder: 2 },
  { id: 'hab-mental-3', dimensionId: 'mental', title: 'Challenge one overthinking pattern', frequency: 'daily', isDefault: true, sortOrder: 3 },

  // Communication & Articulation
  { id: 'hab-comm-1', dimensionId: 'communication', title: 'Record a two-minute speaking exercise', frequency: 'daily', isDefault: true, sortOrder: 1 },
  { id: 'hab-comm-2', dimensionId: 'communication', title: 'Learn one English vocabulary word', frequency: 'daily', isDefault: true, sortOrder: 2 },
  { id: 'hab-comm-3', dimensionId: 'communication', title: 'Initiate one meaningful conversation', frequency: 'daily', isDefault: true, sortOrder: 3 },
  { id: 'hab-comm-4', dimensionId: 'communication', title: 'Practice active listening', frequency: 'daily', isDefault: true, sortOrder: 4 },

  // Physical Development
  { id: 'hab-phys-1', dimensionId: 'physical', title: 'Exercise or walk for 30 minutes', frequency: 'daily', isDefault: true, sortOrder: 1 },
  { id: 'hab-phys-2', dimensionId: 'physical', title: 'Maintain hydration and balanced meals', frequency: 'daily', isDefault: true, sortOrder: 2 },
  { id: 'hab-phys-3', dimensionId: 'physical', title: 'Follow grooming and hygiene', frequency: 'daily', isDefault: true, sortOrder: 3 },
  { id: 'hab-phys-4', dimensionId: 'physical', title: 'Get adequate sleep', frequency: 'daily', isDefault: true, sortOrder: 4 },

  // Intellectual Growth
  { id: 'hab-intel-1', dimensionId: 'intellectual', title: 'Complete the daily curiosity topic', frequency: 'daily', isDefault: true, sortOrder: 1 },
  { id: 'hab-intel-2', dimensionId: 'intellectual', title: 'Write three things learned', frequency: 'daily', isDefault: true, sortOrder: 2 },
  { id: 'hab-intel-3', dimensionId: 'intellectual', title: 'Read for 10–20 minutes', frequency: 'daily', isDefault: true, sortOrder: 3 },

  // Career & Technical Excellence
  { id: 'hab-career-1', dimensionId: 'career', title: 'Complete 60–90 minutes of technical learning', frequency: 'daily', isDefault: true, sortOrder: 1 },
  { id: 'hab-career-2', dimensionId: 'career', title: 'Solve a coding problem when appropriate', frequency: 'daily', isDefault: true, sortOrder: 2 },
  { id: 'hab-career-3', dimensionId: 'career', title: 'Explain one technical concept', frequency: 'daily', isDefault: true, sortOrder: 3 },

  // Emotional Intelligence
  { id: 'hab-emo-1', dimensionId: 'emotional', title: 'Identify your emotions', frequency: 'daily', isDefault: true, sortOrder: 1 },
  { id: 'hab-emo-2', dimensionId: 'emotional', title: "Understand another person's perspective", frequency: 'daily', isDefault: true, sortOrder: 2 },
  { id: 'hab-emo-3', dimensionId: 'emotional', title: 'Practice thoughtful responses', frequency: 'daily', isDefault: true, sortOrder: 3 },

  // Personality & Social Presence
  { id: 'hab-pers-1', dimensionId: 'personality', title: 'Practice confident body language', frequency: 'daily', isDefault: true, sortOrder: 1 },
  { id: 'hab-pers-2', dimensionId: 'personality', title: 'Do something outside your comfort zone', frequency: 'daily', isDefault: true, sortOrder: 2 },
  { id: 'hab-pers-3', dimensionId: 'personality', title: 'Enjoy screen-free leisure time', frequency: 'daily', isDefault: true, sortOrder: 3 },

  // Life Experiences & Exploration
  { id: 'hab-exp-1', dimensionId: 'exploration', title: 'Notice or explore one new detail in your environment', frequency: 'daily', isDefault: true, sortOrder: 1 },
];

export const CURIOSITY_SCHEDULE: Record<number, { day: string; subject: string; focus: string }> = {
  1: { day: 'Monday', subject: 'Psychology', focus: 'Cognitive biases, motivation, and human behavior' },
  2: { day: 'Tuesday', subject: 'Astronomy', focus: 'Cosmology, planetary science, and space exploration' },
  3: { day: 'Wednesday', subject: 'Philosophy', focus: 'Ethics, epistemology, and timeless mental models' },
  4: { day: 'Thursday', subject: 'Finance and Economics', focus: 'Markets, incentives, compounding, and macro trends' },
  5: { day: 'Friday', subject: 'History and Geopolitics', focus: 'Civilizations, diplomacy, and shifting global power' },
  6: { day: 'Saturday', subject: 'Science', focus: 'Physics, biology, chemistry, and scientific breakthroughs' },
  0: { day: 'Sunday', subject: 'Technology', focus: 'Computing architectures, AI systems, and emerging tools' },
};

export const CAREER_CATEGORIES: CareerCategory[] = [
  'Programming',
  'Data Structures and Algorithms',
  'Mathematics',
  'Machine Learning',
  'Deep Learning',
  'Generative AI',
  'LLMs and RAG',
  'Agentic AI',
  'Projects',
  'Interview preparation',
];

export const MOTIVATIONAL_THOUGHTS: string[] = [
  'Discipline is choosing between what you want now and what you want most.',
  'Small, unglamorous repetitions compound into undeniable capability.',
  'Clarity of thought precedes excellence in action.',
  'Confidence is built by keeping the promises you make to yourself.',
  'Curiosity turns ordinary days into an ongoing education.',
  'Respond with intention rather than reacting from habit.',
  'Your standards quietly design your future.',
  'Consistency beats intensity when the horizon is measured in years.',
  'Articulation sharpens thinking; if you can explain it simply, you own it.',
  'Energy is the foundation—protect your sleep, movement, and focus.',
  'Growth lives just outside the routine you have already mastered.',
  'Reflection turns raw experience into usable wisdom.',
  'Build systems that make the right action the easiest default.',
  'Presence in conversation is one of the rarest forms of respect.',
];

export const SPEAKING_PROMPTS = {
  daily_prompt: [
    'Explain a complex idea you learned this week as if speaking to a curious friend.',
    'What is one belief you changed your mind about in the last year, and why?',
    'Describe a book, paper, or project that reshaped how you work.',
    'Summarize the most important challenge you are solving right now in under two minutes.',
    'If you had to teach a 2-minute masterclass on one habit, what would you say?',
  ],
  storytelling: [
    'Tell the story of a difficult problem you solved when the first approach failed.',
    'Describe a memorable conversation that gave you a new perspective.',
    'Share a moment outside your comfort zone and what changed afterward.',
  ],
  prep: [
    'PREP: Remote-first vs. in-person collaboration for early-career engineers.',
    'PREP: Why deliberate daily journaling improves technical decision-making.',
    'PREP: Reading depth vs. breadth in the age of rapid AI tooling.',
  ],
  presentation: [
    'Weekly Challenge: Deliver a 2-minute executive pitch on a technical project you are building.',
    'Weekly Challenge: Present a 3-point synthesis of your biggest learning this week.',
  ],
};

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  dailyActivities: true,
  dailyTime: '08:00',
  learningTopics: true,
  learningTime: '13:00',
  speakingExercises: true,
  speakingTime: '18:00',
  weeklyReview: true,
  weeklyDay: 'Sunday',
  monthlyReview: true,
};

export const ACHIEVEMENT_DEFINITIONS = [
  { key: 'first_step', title: 'First Step', description: 'Complete your first daily activity.' },
  { key: 'streak_3', title: '3-Day Momentum', description: 'Maintain an active EGO streak for 3 consecutive days.' },
  { key: 'streak_7', title: 'Seven-Day Standard', description: 'Sustain a 7-day consistency streak.' },
  { key: 'streak_30', title: 'Thirty-Day Ownership', description: 'Reach a 30-day EGO streak.' },
  { key: 'curious_mind', title: 'Curious Mind', description: 'Complete 3 Curiosity Hub learning topics.' },
  { key: 'articulate_voice', title: 'Articulate Voice', description: 'Log 3 speaking practice sessions.' },
  { key: 'deep_reflector', title: 'Deep Reflector', description: 'Write 5 private journal reflections.' },
  { key: 'builder_mindset', title: 'Builder Mindset', description: 'Complete 5 technical learning items or coding problems.' },
];
