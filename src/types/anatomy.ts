export type LessonId = 'lesson-1' | 'lesson-2' | 'lesson-3' | 'lesson-4' | 'lesson-5';

export interface ImageTransform {
  /** Crop percentages (0..45) from each edge of the raw photograph */
  cropTop: number;
  cropRight: number;
  cropBottom: number;
  cropLeft: number;
  /** Deskew angle in degrees (-10 to +10) */
  rotation: number;
  /** Brightness percentage (50 to 180, default 100) */
  brightness: number;
  /** Contrast percentage (50 to 200, default 100) */
  contrast: number;
  /** Paper glare/shadow clean strength (0 to 100) */
  paperClean: number;
}

export interface AnatomyLabel {
  id: string;
  /** Canonical Vietnamese display answer */
  answer: string;
  /** Optional additional accepted answers (e.g., alternate synonyms) */
  acceptedAnswers?: string[];
  /** Optional parent group name for organization / filtering */
  group?: string;
  /** True if this box masks a bold bone group header (can be toggled on/off in study mode) */
  isBoldGroup?: boolean;
  /** Relative coordinates (%) within the cropped image canvas */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Background color matching the Netter page region behind the text */
  bgColor: string;
  /** Optional text alignment inside the mask input */
  align?: 'left' | 'right' | 'center';
}

export interface LessonDefinition {
  id: LessonId;
  order: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  defaultTransform: ImageTransform;
  defaultLabels: AnatomyLabel[];
}

export type AnswerStatus = 'idle' | 'correct' | 'wrong';

export interface LabelProgress {
  value: string;
  status: AnswerStatus;
  hintShown: boolean;
  revealed: boolean;
}

export interface LessonUserState {
  lessonId: LessonId;
  imageTransform: ImageTransform;
  /** If defined and non-empty, overrides LessonDefinition.defaultLabels */
  customLabels?: AnatomyLabel[];
  progress: Record<string, LabelProgress>;
  hideBoldGroups: boolean;
  updatedAtMs: number;
}

export interface PersistedAppData {
  version: number;
  activeLessonId: LessonId;
  lessons: Record<LessonId, LessonUserState>;
}

export interface CustomFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
  firestoreDatabaseId?: string;
}
