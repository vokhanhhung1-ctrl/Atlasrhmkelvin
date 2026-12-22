import {
  CustomFirebaseConfig,
  LessonId,
  LessonUserState,
  PersistedAppData,
} from '../types/anatomy';
import { clampTransform } from './canvasProcessor';

const APP_DATA_STORAGE_KEY = 'skull_anatomy_atlas_state_v1';
const CUSTOM_FIREBASE_STORAGE_KEY = 'skull_anatomy_custom_firebase_v1';

export const LESSON_IDS: LessonId[] = [
  'lesson-1',
  'lesson-2',
  'lesson-3',
  'lesson-4',
  'lesson-5',
];

export function loadLocalAppData(): PersistedAppData | null {
  try {
    const raw = window.localStorage.getItem(APP_DATA_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedAppData;
    if (!parsed || typeof parsed !== 'object' || !parsed.lessons) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalAppData(data: PersistedAppData): void {
  try {
    window.localStorage.setItem(APP_DATA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function loadCustomFirebaseConfig(): CustomFirebaseConfig | null {
  try {
    const raw = window.localStorage.getItem(CUSTOM_FIREBASE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CustomFirebaseConfig;
    if (!parsed || !parsed.apiKey || !parsed.projectId || !parsed.authDomain || !parsed.appId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveCustomFirebaseConfig(config: CustomFirebaseConfig | null): void {
  try {
    if (!config) {
      window.localStorage.removeItem(CUSTOM_FIREBASE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(CUSTOM_FIREBASE_STORAGE_KEY, JSON.stringify(config));
    }
  } catch {
    // Ignore storage issues
  }
}

export function validateImportedData(raw: unknown): PersistedAppData | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<PersistedAppData>;
  if (!candidate.lessons || typeof candidate.lessons !== 'object') return null;

  const activeLessonId: LessonId = LESSON_IDS.includes(candidate.activeLessonId as LessonId)
    ? (candidate.activeLessonId as LessonId)
    : 'lesson-1';

  const sanitizedLessons = {} as Record<LessonId, LessonUserState>;
  let validCount = 0;

  for (const id of LESSON_IDS) {
    const entry = (candidate.lessons as Record<string, Partial<LessonUserState>>)[id];
    if (!entry || typeof entry !== 'object') continue;
    validCount += 1;

    const cleanProgress: LessonUserState['progress'] = {};
    if (entry.progress && typeof entry.progress === 'object') {
      for (const [labelId, p] of Object.entries(entry.progress)) {
        if (p && typeof p === 'object') {
          cleanProgress[labelId] = {
            value: typeof p.value === 'string' ? p.value.slice(0, 150) : '',
            status: p.status === 'correct' || p.status === 'wrong' ? p.status : 'idle',
            hintShown: Boolean(p.hintShown),
            revealed: Boolean(p.revealed),
          };
        }
      }
    }

    sanitizedLessons[id] = {
      lessonId: id,
      imageTransform: clampTransform(entry.imageTransform ?? {}),
      customLabels: Array.isArray(entry.customLabels)
        ? entry.customLabels.slice(0, 120)
        : undefined,
      progress: cleanProgress,
      hideBoldGroups: Boolean(entry.hideBoldGroups),
      updatedAtMs: typeof entry.updatedAtMs === 'number' ? entry.updatedAtMs : Date.now(),
    };
  }

  if (validCount === 0) return null;

  return {
    version: 1,
    activeLessonId,
    lessons: sanitizedLessons,
  };
}

export function exportAppDataAsJson(data: PersistedAppData): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `giai-phau-xuong-so-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
