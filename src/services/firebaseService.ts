import { initializeApp, deleteApp, FirebaseApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  Firestore,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import defaultFirebaseConfig from '../../firebase-applet-config.json';
import { CustomFirebaseConfig, LessonId, LessonUserState } from '../types/anatomy';
import { clampTransform } from '../utils/canvasProcessor';
import { loadCustomFirebaseConfig } from '../utils/storage';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

interface FirebaseRuntime {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  isCustom: boolean;
  projectId: string;
}

let runtime: FirebaseRuntime | null = null;
let appInstanceCounter = 0;

function createFirebaseRuntime(customConfig: CustomFirebaseConfig | null): FirebaseRuntime {
  const isCustom = Boolean(customConfig);
  const activeConfig = customConfig ?? defaultFirebaseConfig;
  const appName = isCustom ? `skull-custom-${++appInstanceCounter}` : 'skull-default-app';

  const app = initializeApp(
    {
      apiKey: activeConfig.apiKey,
      authDomain: activeConfig.authDomain,
      projectId: activeConfig.projectId,
      storageBucket: activeConfig.storageBucket || '',
      messagingSenderId: activeConfig.messagingSenderId || '',
      appId: activeConfig.appId,
    },
    appName,
  );

  const db = activeConfig.firestoreDatabaseId
    ? getFirestore(app, activeConfig.firestoreDatabaseId)
    : getFirestore(app);
  const auth = getAuth(app);

  return {
    app,
    auth,
    db,
    isCustom,
    projectId: activeConfig.projectId,
  };
}

export function getFirebaseRuntime(): FirebaseRuntime {
  if (!runtime) {
    const custom = typeof window !== 'undefined' ? loadCustomFirebaseConfig() : null;
    runtime = createFirebaseRuntime(custom);
  }
  return runtime;
}

export async function reinitializeFirebase(customConfig: CustomFirebaseConfig | null): Promise<FirebaseRuntime> {
  if (runtime) {
    const oldApp = runtime.app;
    runtime = null;
    try {
      await deleteApp(oldApp);
    } catch {
      // Ignore cleanup errors
    }
  }
  runtime = createFirebaseRuntime(customConfig);
  return runtime;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const currentAuth = runtime?.auth;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentAuth?.currentUser?.uid,
      email: currentAuth?.currentUser?.email,
      emailVerified: currentAuth?.currentUser?.emailVerified,
      isAnonymous: currentAuth?.currentUser?.isAnonymous,
      tenantId: currentAuth?.currentUser?.tenantId,
      providerInfo:
        currentAuth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  const { db } = getFirebaseRuntime();
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    // Permission denied on /test/connection still proves online reachability to Firestore
    return true;
  }
}

export async function signInWithGoogle(): Promise<User> {
  const { auth } = getFirebaseRuntime();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  await ensureUserProfile(result.user);
  return result.user;
}

export async function signOutGoogle(): Promise<void> {
  const { auth } = getFirebaseRuntime();
  await signOut(auth);
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  const { auth } = getFirebaseRuntime();
  return onAuthStateChanged(auth, callback);
}

export async function ensureUserProfile(user: User): Promise<void> {
  const { db } = getFirebaseRuntime();
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    const displayName = (user.displayName || 'Học viên Giải phẫu').slice(0, 120);
    const email = (user.email || '').slice(0, 254);

    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserLessonStates(
  uid: string,
  onUpdate: (remoteLessons: Partial<Record<LessonId, LessonUserState>>) => void,
  onError?: (err: Error) => void,
): () => void {
  const { db } = getFirebaseRuntime();
  const path = `users/${uid}/lessonStates`;
  const q = query(
    collection(db, 'users', uid, 'lessonStates'),
    where('ownerId', '==', uid),
    limit(10),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const updates: Partial<Record<LessonId, LessonUserState>> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const lessonId = data.lessonId as LessonId;
        const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : Date.now();
        updates[lessonId] = {
          lessonId,
          hideBoldGroups: Boolean(data.hideBoldGroups),
          imageTransform: clampTransform(data.imageTransform ?? {}),
          progress: data.progress && typeof data.progress === 'object' ? data.progress : {},
          customLabels:
            Array.isArray(data.customLabels) && data.customLabels.length > 0
              ? data.customLabels
              : undefined,
          updatedAtMs: updatedAt,
        };
      });
      onUpdate(updates);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function saveLessonStateToCloud(
  uid: string,
  lessonState: LessonUserState,
): Promise<void> {
  const { db } = getFirebaseRuntime();
  const path = `users/${uid}/lessonStates/${lessonState.lessonId}`;
  const docRef = doc(db, 'users', uid, 'lessonStates', lessonState.lessonId);

  const sanitizedTransform = clampTransform(lessonState.imageTransform);
  const sanitizedLabels = (lessonState.customLabels ?? []).slice(0, 120).map((lbl) => ({
    id: String(lbl.id).slice(0, 64),
    answer: String(lbl.answer).slice(0, 140),
    acceptedAnswers: Array.isArray(lbl.acceptedAnswers)
      ? lbl.acceptedAnswers.slice(0, 10).map((s) => String(s).slice(0, 140))
      : [],
    group: lbl.group ? String(lbl.group).slice(0, 80) : '',
    isBoldGroup: Boolean(lbl.isBoldGroup),
    x: Number(lbl.x) || 0,
    y: Number(lbl.y) || 0,
    width: Number(lbl.width) || 12,
    height: Number(lbl.height) || 2.5,
    bgColor: String(lbl.bgColor || '#f2f3f5').slice(0, 20),
    align: lbl.align || 'left',
  }));

  const sanitizedProgress: Record<string, { value: string; status: string; hintShown: boolean; revealed: boolean }> = {};
  const entries = Object.entries(lessonState.progress).slice(0, 150);
  for (const [k, v] of entries) {
    sanitizedProgress[String(k).slice(0, 64)] = {
      value: String(v.value || '').slice(0, 150),
      status: v.status === 'correct' || v.status === 'wrong' ? v.status : 'idle',
      hintShown: Boolean(v.hintShown),
      revealed: Boolean(v.revealed),
    };
  }

  try {
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      await setDoc(docRef, {
        ownerId: uid,
        lessonId: lessonState.lessonId,
        hideBoldGroups: Boolean(lessonState.hideBoldGroups),
        imageTransform: sanitizedTransform,
        progress: sanitizedProgress,
        customLabels: sanitizedLabels,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        hideBoldGroups: Boolean(lessonState.hideBoldGroups),
        imageTransform: sanitizedTransform,
        progress: sanitizedProgress,
        customLabels: sanitizedLabels,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
