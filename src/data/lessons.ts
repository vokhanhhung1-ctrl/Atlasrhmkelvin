import { LESSON_1 } from './lesson1';
import { LESSON_2 } from './lesson2';
import { LESSON_3 } from './lesson3';
import { LESSON_4 } from './lesson4';
import { LESSON_5 } from './lesson5';
import {
  LessonDefinition,
  LessonId,
  LessonUserState,
  PersistedAppData,
} from '../types/anatomy';

export const LESSONS: LessonDefinition[] = [
  LESSON_1,
  LESSON_2,
  LESSON_3,
  LESSON_4,
  LESSON_5,
];

export const LESSON_MAP: Record<LessonId, LessonDefinition> = {
  'lesson-1': LESSON_1,
  'lesson-2': LESSON_2,
  'lesson-3': LESSON_3,
  'lesson-4': LESSON_4,
  'lesson-5': LESSON_5,
};

export function createDefaultLessonState(lesson: LessonDefinition): LessonUserState {
  return {
    lessonId: lesson.id,
    imageTransform: { ...lesson.defaultTransform },
    progress: {},
    hideBoldGroups: false, // Default: keep bold bone group headers visible as helpful anchors
    updatedAtMs: 0,
  };
}

export function createDefaultAppData(): PersistedAppData {
  return {
    version: 1,
    activeLessonId: 'lesson-1',
    lessons: {
      'lesson-1': createDefaultLessonState(LESSON_1),
      'lesson-2': createDefaultLessonState(LESSON_2),
      'lesson-3': createDefaultLessonState(LESSON_3),
      'lesson-4': createDefaultLessonState(LESSON_4),
      'lesson-5': createDefaultLessonState(LESSON_5),
    },
  };
}

/**
 * Merges persisted data with lesson defaults so newly added fields or missing lessons never crash.
 */
export function hydrateAppData(stored: PersistedAppData | null): PersistedAppData {
  const base = createDefaultAppData();
  if (!stored || !stored.lessons) return base;

  const lessons = { ...base.lessons };
  for (const lesson of LESSONS) {
    const incoming = stored.lessons[lesson.id];
    if (incoming) {
      lessons[lesson.id] = {
        lessonId: lesson.id,
        imageTransform: {
          ...lesson.defaultTransform,
          ...incoming.imageTransform,
        },
        customLabels:
          Array.isArray(incoming.customLabels) && incoming.customLabels.length > 0
            ? incoming.customLabels
            : undefined,
        progress: incoming.progress ?? {},
        hideBoldGroups: Boolean(incoming.hideBoldGroups),
        updatedAtMs: incoming.updatedAtMs ?? Date.now(),
      };
    }
  }

  return {
    version: 1,
    activeLessonId: stored.activeLessonId && LESSON_MAP[stored.activeLessonId]
      ? stored.activeLessonId
      : 'lesson-1',
    lessons,
  };
}
