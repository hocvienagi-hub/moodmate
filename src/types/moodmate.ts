export type AppPage =
  | 'home'
  | 'checkin'
  | 'journal'
  | 'music'
  | 'ai'
  | 'stats'
  | 'support'
  | 'profile';

export type EmotionId =
  | 'happy'
  | 'sad'
  | 'angry'
  | 'anxious'
  | 'tired'
  | 'peaceful'
  | 'disappointed'
  | 'joyful';

export interface EmotionOption {
  id: EmotionId;
  emoji: string;
  label: string;
  shortDesc: string;
  color: string;
  softBg: string;
  borderColor: string;
  textColor: string;
}

export interface MoodCheckIn {
  id: string;
  userId: string;
  emotionId: EmotionId;
  score: number; // 1 - 10
  note: string;
  factors: string[];
  createdAt: string; // ISO string
}

export type JournalVisibility = 'private' | 'seek_support';

export interface JournalEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  emotionId: EmotionId;
  visibility: JournalVisibility;
  promptUsed?: string;
  createdAt: string;
  updatedAt: string;
}

export type MusicCategoryId =
  | 'happy'
  | 'relax'
  | 'gentle'
  | 'focus'
  | 'sad'
  | 'meditation';

export interface MusicCategory {
  id: MusicCategoryId;
  label: string;
  description: string;
  accentBg: string;
  accentText: string;
}

export interface AudioTrack {
  id: string;
  userId: string;
  title: string;
  artist: string;
  category: MusicCategoryId;
  durationSec: number;
  sourceType: 'synth' | 'uploaded';
  synthPreset?: 'rain_lofi' | 'morning_chimes' | 'study_pulse' | 'forest_zen' | 'soft_piano' | 'twilight_warmth';
  fileName?: string;
  mimeType?: string;
  createdAt: string;
}

export interface Playlist {
  id: string;
  userId: string;
  name: string;
  description: string;
  trackIds: string[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  detectedEmotion?: string;
  suggestions?: string[];
  isCrisis?: boolean;
  createdAt: string;
}

export interface TrustedContact {
  id: string;
  role: 'homeroom_teacher' | 'school_counselor' | 'parent_guardian' | 'trusted_adult';
  roleLabel: string;
  name: string;
  phoneOrContact: string;
  availability: string;
  note: string;
}

export interface StudentAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  gradeLevel: 'THCS' | 'THPT';
  className: string;
  schoolName: string;
  wellnessGoal: string;
  isDemo?: boolean;
  createdAt: string;
}

export type StatsRange = '7d' | '30d' | 'all';
