import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Cloud,
  Eye,
  EyeOff,
  Menu,
  Pencil,
  RotateCcw,
  RefreshCw,
  BookOpenCheck,
  Tag,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  AnatomyLabel,
  CustomFirebaseConfig,
  ImageTransform,
  LessonId,
  LessonUserState,
  PersistedAppData,
} from './types/anatomy';
import { hydrateAppData, LESSON_MAP, LESSONS } from './data/lessons';
import { checkAnatomyAnswer } from './utils/grading';
import {
  exportAppDataAsJson,
  loadCustomFirebaseConfig,
  loadLocalAppData,
  saveCustomFirebaseConfig,
  saveLocalAppData,
  validateImportedData,
} from './utils/storage';
import {
  ensureUserProfile,
  getFirebaseRuntime,
  reinitializeFirebase,
  saveLessonStateToCloud,
  signInWithGoogle,
  signOutGoogle,
  subscribeAuth,
  subscribeUserLessonStates,
  testFirestoreConnection,
} from './services/firebaseService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { computeLessonStat, SidebarNav } from './components/SidebarNav';
import { AtlasViewport } from './components/AtlasViewport';
import { EditSidebar, EditTab } from './components/EditSidebar';
import { SyncModal } from './components/SyncModal';

function SkullAnatomyWorkspace() {
  const [appData, setAppData] = useState<PersistedAppData>(() =>
    hydrateAppData(typeof window !== 'undefined' ? loadLocalAppData() : null),
  );

  // Modes & UI state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTab, setEditTab] = useState<EditTab>('labels');
  const [showCropGrid, setShowCropGrid] = useState(true);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [selectedLabelId, setSelectedLabelId] = useState<string | null>(null);
  const [isEyedropperActive, setIsEyedropperActive] = useState(false);
  const [isAddMode, setIsAddMode] = useState(false);
  const [hasUnsavedEdit, setHasUnsavedEdit] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Firebase Auth & Sync state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState('');
  const [customConfig, setCustomConfig] = useState<CustomFirebaseConfig | null>(() =>
    typeof window !== 'undefined' ? loadCustomFirebaseConfig() : null,
  );
  const [firebaseEpoch, setFirebaseEpoch] = useState(0);

  const cloudSaveTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const appDataRef = useRef(appData);
  appDataRef.current = appData;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const activeLesson = LESSON_MAP[appData.activeLessonId];
  const activeState = appData.lessons[appData.activeLessonId];

  const activeLabels = useMemo<AnatomyLabel[]>(() => {
    return activeState.customLabels?.length
      ? activeState.customLabels
      : activeLesson.defaultLabels;
  }, [activeLesson.defaultLabels, activeState.customLabels]);

  const activeStat = useMemo(
    () => computeLessonStat(activeLesson, activeState),
    [activeLesson, activeState],
  );

  const wrongCount = useMemo(() => {
    const countable = activeState.hideBoldGroups
      ? activeLabels
      : activeLabels.filter((l) => !l.isBoldGroup);
    return countable.filter((l) => activeState.progress[l.id]?.status === 'wrong').length;
  }, [activeLabels, activeState.hideBoldGroups, activeState.progress]);

  // Persist to localStorage automatically
  useEffect(() => {
    saveLocalAppData(appData);
  }, [appData]);

  // Boot Firestore connection check & Auth subscription
  useEffect(() => {
    let active = true;
    testFirestoreConnection();

    const unsubscribe = subscribeAuth((nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        ensureUserProfile(nextUser).catch((err) => {
          console.error(err);
        });
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [firebaseEpoch]);

  // Realtime Firestore sync subscription when signed in
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    setSyncStatus('syncing');
    setSyncMessage('Đang đồng bộ từ đám mây...');

    const unsubscribe = subscribeUserLessonStates(
      uid,
      (remoteLessons) => {
        setAppData((prev) => {
          let changed = false;
          const nextLessons = { ...prev.lessons };

          for (const [idStr, remote] of Object.entries(remoteLessons)) {
            const id = idStr as LessonId;
            if (!remote || !nextLessons[id]) continue;
            if (remote.updatedAtMs > (nextLessons[id].updatedAtMs ?? 0)) {
              nextLessons[id] = remote;
              changed = true;
            }
          }

          return changed ? { ...prev, lessons: nextLessons } : prev;
        });

        setSyncStatus('synced');
        setSyncMessage('Đã đồng bộ thời gian thực');
      },
      (err) => {
        setSyncStatus('error');
        setSyncMessage(`Lỗi đồng bộ: ${err.message.slice(0, 90)}`);
      },
    );

    return unsubscribe;
  }, [authReady, uid, firebaseEpoch]);

  // Debounced cloud sync helper (never fires on raw keystrokes or drag frames)
  const scheduleCloudSync = useCallback(
    (lessonId: LessonId) => {
      if (!user) return;
      if (cloudSaveTimerRef.current) {
        window.clearTimeout(cloudSaveTimerRef.current);
      }
      cloudSaveTimerRef.current = window.setTimeout(async () => {
        const latestState = appDataRef.current.lessons[lessonId];
        if (!latestState) return;
        setSyncStatus('syncing');
        setSyncMessage('Đang lưu lên đám mây...');
        try {
          await saveLessonStateToCloud(user.uid, latestState);
          setSyncStatus('synced');
          setSyncMessage('Đã lưu đồng bộ lên Google');
        } catch {
          setSyncStatus('error');
          setSyncMessage('Không thể lưu lên đám mây (đã lưu cục bộ)');
        }
      }, 1400);
    },
    [user],
  );

  const updateActiveLessonState = useCallback(
    (updater: (prev: LessonUserState) => LessonUserState, syncCloud = false) => {
      setAppData((prev) => {
        const id = prev.activeLessonId;
        const nextLesson = updater(prev.lessons[id]);
        return {
          ...prev,
          lessons: {
            ...prev.lessons,
            [id]: {
              ...nextLesson,
              updatedAtMs: Date.now(),
            },
          },
        };
      });
      if (syncCloud) {
        scheduleCloudSync(appDataRef.current.activeLessonId);
      }
    },
    [scheduleCloudSync],
  );

  // Study Mode handlers
  const handleSelectLesson = useCallback((id: LessonId) => {
    setAppData((prev) => ({ ...prev, activeLessonId: id }));
    setSelectedLabelId(null);
    setIsEyedropperActive(false);
    setIsAddMode(false);
    setIsReviewMode(false);
  }, []);

  const handleInputChange = useCallback(
    (labelId: string, value: string) => {
      updateActiveLessonState((prev) => {
        const existing = prev.progress[labelId];
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [labelId]: {
              value,
              status: existing?.status === 'correct' ? 'correct' : 'idle',
              hintShown: existing?.hintShown ?? false,
              revealed: existing?.revealed ?? false,
            },
          },
        };
      }, false);
    },
    [updateActiveLessonState],
  );

  const handleCheckAnswer = useCallback(
    (labelId: string, rawValue: string) => {
      const target = activeLabels.find((l) => l.id === labelId);
      if (!target) return;
      const isRight = checkAnatomyAnswer(rawValue, target.answer, target.acceptedAnswers);

      updateActiveLessonState((prev) => {
        const existing = prev.progress[labelId];
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [labelId]: {
              value: isRight ? target.answer : rawValue,
              status: isRight ? 'correct' : 'wrong',
              hintShown: isRight ? false : (existing?.hintShown ?? false),
              revealed: isRight ? false : (existing?.revealed ?? false),
            },
          },
        };
      }, true);
    },
    [activeLabels, updateActiveLessonState],
  );

  const handleToggleHint = useCallback(
    (labelId: string) => {
      updateActiveLessonState((prev) => {
        const existing = prev.progress[labelId] ?? {
          value: '',
          status: 'wrong' as const,
          hintShown: false,
          revealed: false,
        };
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [labelId]: {
              ...existing,
              hintShown: !existing.hintShown,
              revealed: false,
            },
          },
        };
      }, false);
    },
    [updateActiveLessonState],
  );

  const handleRevealAnswer = useCallback(
    (labelId: string) => {
      updateActiveLessonState((prev) => {
        const existing = prev.progress[labelId] ?? {
          value: '',
          status: 'wrong' as const,
          hintShown: false,
          revealed: false,
        };
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [labelId]: {
              ...existing,
              revealed: !existing.revealed,
            },
          },
        };
      }, false);
    },
    [updateActiveLessonState],
  );

  const handleRetryWrong = () => {
    updateActiveLessonState((prev) => {
      const nextProgress = { ...prev.progress };
      for (const [id, item] of Object.entries(nextProgress)) {
        if (item.status === 'wrong') {
          nextProgress[id] = {
            value: '',
            status: 'idle',
            hintShown: false,
            revealed: false,
          };
        }
      }
      return { ...prev, progress: nextProgress };
    }, true);
    showToast('Đã đặt lại tất cả các ô làm sai.');
  };

  const handleResetLessonProgress = () => {
    updateActiveLessonState((prev) => ({ ...prev, progress: {} }), true);
    showToast(`Đã làm mới tiến độ ${activeLesson.shortTitle}.`);
  };

  const handleToggleBoldGroups = () => {
    updateActiveLessonState(
      (prev) => ({ ...prev, hideBoldGroups: !prev.hideBoldGroups }),
      true,
    );
  };

  // Edit Mode handlers
  const ensureMutableLabels = (prev: LessonUserState): AnatomyLabel[] => {
    return prev.customLabels?.length
      ? prev.customLabels.map((l) => ({ ...l }))
      : activeLesson.defaultLabels.map((l) => ({ ...l }));
  };

  const handleUpdateLabel = useCallback(
    (labelId: string, patch: Partial<AnatomyLabel>) => {
      setHasUnsavedEdit(true);
      updateActiveLessonState((prev) => {
        const list = ensureMutableLabels(prev);
        const idx = list.findIndex((l) => l.id === labelId);
        if (idx === -1) return prev;
        list[idx] = { ...list[idx], ...patch };
        return { ...prev, customLabels: list };
      }, false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeLesson.defaultLabels, updateActiveLessonState],
  );

  const handleApplyColorToGroup = (groupName: string, color: string) => {
    setHasUnsavedEdit(true);
    updateActiveLessonState((prev) => {
      const list = ensureMutableLabels(prev).map((l) =>
        l.group === groupName ? { ...l, bgColor: color } : l,
      );
      return { ...prev, customLabels: list };
    }, false);
    showToast(`Đã áp dụng màu ${color} cho toàn bộ nhóm ${groupName}.`);
  };

  const handleDeleteLabel = (labelId: string) => {
    setHasUnsavedEdit(true);
    updateActiveLessonState((prev) => {
      const list = ensureMutableLabels(prev).filter((l) => l.id !== labelId);
      return { ...prev, customLabels: list };
    }, false);
    setSelectedLabelId(null);
    showToast('Đã xóa ô nhãn.');
  };

  const handleAddLabelAtPercent = useCallback(
    (x: number, y: number, sampledBg: string) => {
      const newId = `custom-${Date.now().toString(36)}`;
      const newLabel: AnatomyLabel = {
        id: newId,
        answer: 'Nhãn giải phẫu mới',
        group: 'Tùy chỉnh',
        x,
        y,
        width: 13,
        height: 2.2,
        bgColor: sampledBg,
        align: 'left',
      };
      setHasUnsavedEdit(true);
      updateActiveLessonState((prev) => {
        const list = ensureMutableLabels(prev);
        return { ...prev, customLabels: [...list, newLabel] };
      }, false);
      setSelectedLabelId(newId);
      setIsAddMode(false);
      showToast('Đã thêm ô nhãn mới. Hãy nhập đáp án ở bảng bên phải.');
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeLesson.defaultLabels, updateActiveLessonState, showToast],
  );

  const handlePickColorFromCanvas = useCallback(
    (hex: string) => {
      if (selectedLabelId) {
        handleUpdateLabel(selectedLabelId, { bgColor: hex });
        showToast(`Đã hút màu ${hex} cho khung đang chọn.`);
      }
      setIsEyedropperActive(false);
    },
    [handleUpdateLabel, selectedLabelId, showToast],
  );

  const handleResetLessonLabels = () => {
    setHasUnsavedEdit(true);
    updateActiveLessonState((prev) => ({ ...prev, customLabels: undefined }), false);
    setSelectedLabelId(null);
    showToast('Đã khôi phục tọa độ nhãn mặc định.');
  };

  const handleChangeTransform = useCallback(
    (next: ImageTransform) => {
      setHasUnsavedEdit(true);
      updateActiveLessonState((prev) => ({ ...prev, imageTransform: next }), false);
    },
    [updateActiveLessonState],
  );

  const handleSaveChanges = async () => {
    saveLocalAppData(appDataRef.current);
    setHasUnsavedEdit(false);
    if (user) {
      setSyncStatus('syncing');
      try {
        await saveLessonStateToCloud(user.uid, appDataRef.current.lessons[appData.activeLessonId]);
        setSyncStatus('synced');
        setSyncMessage('Đã lưu tọa độ & cắt ảnh lên Google');
        showToast('Đã lưu thay đổi và đồng bộ lên Google.');
      } catch {
        setSyncStatus('error');
        showToast('Đã lưu cục bộ (chưa đồng bộ được lên đám mây).');
      }
    } else {
      showToast('Đã lưu toàn bộ tọa độ và thông số ảnh.');
    }
  };

  // Google Sync & Backup handlers
  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setSyncMessage('');
    try {
      const signedInUser = await signInWithGoogle();
      setUser(signedInUser);
      // Push local progress up for current lesson if no remote data overrides
      await saveLessonStateToCloud(signedInUser.uid, appDataRef.current.lessons[appData.activeLessonId]);
      showToast(`Xin chào ${signedInUser.displayName || signedInUser.email}!`);
    } catch (err) {
      setSyncStatus('error');
      setSyncMessage(
        err instanceof Error
          ? `Đăng nhập thất bại: ${err.message}`
          : 'Không thể đăng nhập bằng Google.',
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutGoogle();
    setUser(null);
    setSyncStatus('idle');
    setSyncMessage('');
    showToast('Đã đăng xuất tài khoản Google.');
  };

  const handleForceSync = async () => {
    if (!user) return;
    setSyncStatus('syncing');
    setSyncMessage('Đang đồng bộ cả 5 bài học...');
    try {
      for (const lesson of LESSONS) {
        await saveLessonStateToCloud(user.uid, appDataRef.current.lessons[lesson.id]);
      }
      setSyncStatus('synced');
      setSyncMessage('Đã đồng bộ đầy đủ cả 5 bài lên Google');
      showToast('Đồng bộ đám mây hoàn tất.');
    } catch {
      setSyncStatus('error');
      setSyncMessage('Đồng bộ thất bại. Kiểm tra kết nối mạng hoặc quyền Firestore.');
    }
  };

  const handleSaveCustomFirebase = async (nextConfig: CustomFirebaseConfig | null) => {
    saveCustomFirebaseConfig(nextConfig);
    setCustomConfig(nextConfig);
    await reinitializeFirebase(nextConfig);
    setUser(null);
    setFirebaseEpoch((n) => n + 1);
    showToast(
      nextConfig
        ? 'Đã chuyển sang dự án Firebase cá nhân.'
        : 'Đã khôi phục Firebase mặc định.',
    );
  };

  const handleImportJson = async (file: File) => {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const validated = validateImportedData(parsed);
    if (!validated) {
      throw new Error('Cấu trúc tệp JSON không khớp dữ liệu Giải phẫu Xương Sọ.');
    }
    const hydrated = hydrateAppData(validated);
    setAppData(hydrated);
    saveLocalAppData(hydrated);
    showToast('Đã khôi phục dữ liệu từ tệp JSON.');
  };

  const selectedLabel = useMemo(
    () => activeLabels.find((l) => l.id === selectedLabelId) ?? null,
    [activeLabels, selectedLabelId],
  );

  const firebaseMeta = getFirebaseRuntime();

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      {/* Top Header Bar: Clean 3-zone medical studio bar */}
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-4 z-40">
        {/* Zone 1: Mobile drawer button + Brand wordmark */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Mở danh sách 5 bài tập"
            className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            Giải Phẫu Xương Sọ
          </span>
        </div>

        {/* Zone 2: Clean Desktop Lesson Quick Links (5 lessons) */}
        <nav
          aria-label="Chuyển nhanh bài học"
          className="hidden xl:flex items-center gap-5 text-sm font-medium text-slate-600"
        >
          {LESSONS.map((lesson) => {
            const isCurrent = lesson.id === activeLesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleSelectLesson(lesson.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  isCurrent
                    ? 'text-sky-700 font-semibold border-sky-600'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Bài {lesson.order}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action - Google Sync / Account */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setSyncModalOpen(true)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
              user
                ? 'bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100'
                : 'bg-sky-600 text-white hover:bg-sky-700'
            }`}
          >
            <Cloud className="w-4 h-4 shrink-0" />
            <span>{user ? user.displayName?.split(' ')[0] || 'Đã đồng bộ' : 'Kết nối Google'}</span>
          </button>
        </div>
      </header>

      {/* Mobile horizontal lesson tab strip (compact, under 15% sticky budget with header) */}
      <div className="lg:hidden shrink-0 bg-white border-b border-slate-200 px-2 py-1.5 overflow-x-auto flex items-center gap-1.5">
        {LESSONS.map((lesson) => {
          const isCurrent = lesson.id === activeLesson.id;
          const st = computeLessonStat(lesson, appData.lessons[lesson.id]);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => handleSelectLesson(lesson.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isCurrent
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
              }`}
            >
              Bài {lesson.order} · {st.correct}/{st.total}
            </button>
          );
        })}
      </div>

      {/* Main Content Body */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <SidebarNav
          lessons={LESSONS}
          activeLessonId={activeLesson.id}
          lessonStates={appData.lessons}
          onSelectLesson={handleSelectLesson}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Workspace Column: Toolbar + Interactive Atlas Stage (+ Edit Inspector) */}
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
          {/* Workspace Study / Edit Toolbar */}
          <div className="shrink-0 bg-white border-b border-slate-200 px-3 sm:px-5 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            {/* Left: Lesson Title & Live Progress (hidden title on mobile where tab strip already shows lesson) */}
            <div className="min-w-0 flex-1 hidden sm:block">
              <div className="flex items-center gap-2.5 flex-nowrap">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate min-w-0">
                  {activeLesson.title}
                </h1>
                <span className="text-slate-300 shrink-0" aria-hidden="true">
                  /
                </span>
                <span
                  data-testid="lesson-progress-text"
                  className="font-mono-nums text-xs sm:text-sm font-semibold text-sky-700 whitespace-nowrap shrink-0"
                >
                  {activeStat.correct} / {activeStat.total} ({activeStat.percent}%)
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full max-w-md bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    activeStat.percent === 100 ? 'bg-emerald-500' : 'bg-sky-600'
                  }`}
                  style={{ width: `${activeStat.percent}%` }}
                />
              </div>
            </div>

            {/* Right: Mode Switch & Study Helpers (single scrollable row on mobile) */}
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto shrink-0">
              {/* Segmented Switch: Study Mode vs Edit Mode */}
              <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/80 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditMode(false);
                    setIsEyedropperActive(false);
                    setIsAddMode(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    !isEditMode
                      ? 'bg-white text-sky-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  Chế độ Học
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditMode(true);
                    setIsReviewMode(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    isEditMode
                      ? 'bg-white text-sky-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Chỉnh sửa
                </button>
              </div>

              {!isEditMode && (
                <>
                  {/* Review Mode (Hide/Show all masks) */}
                  <button
                    type="button"
                    onClick={() => setIsReviewMode((prev) => !prev)}
                    aria-pressed={isReviewMode}
                    title="Tạm ẩn toàn bộ khung che để xem ảnh gốc sạch chữ ôn bài"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      isReviewMode
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isReviewMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{isReviewMode ? 'Đang xem gốc' : 'Ôn tập'}</span>
                  </button>

                  {/* Toggle Bold Bone Group Headers */}
                  <button
                    type="button"
                    onClick={handleToggleBoldGroups}
                    aria-pressed={activeState.hideBoldGroups}
                    aria-label={
                      activeState.hideBoldGroups ? 'Đang che nhóm xương in đậm' : 'Đang hiện nhóm xương in đậm'
                    }
                    title="Chọn ẩn luôn tên nhóm xương in đậm (mức khó) hoặc giữ nguyên làm gợi ý"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      activeState.hideBoldGroups
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">
                      {activeState.hideBoldGroups ? 'Đang che nhóm xương' : 'Hiện nhóm xương'}
                    </span>
                  </button>

                  {/* Retry Wrong */}
                  {wrongCount > 0 && (
                    <button
                      type="button"
                      onClick={handleRetryWrong}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Làm lại ô sai ({wrongCount})
                    </button>
                  )}

                  {/* Reset Whole Lesson */}
                  <button
                    type="button"
                    onClick={handleResetLessonProgress}
                    aria-label="Làm lại toàn bộ bài này"
                    title="Xóa kết quả để làm lại toàn bộ bài này"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">Làm lại bài</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Interactive Stage + Optional Edit Inspector */}
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden relative">
            <AtlasViewport
              lessonId={activeLesson.id}
              imageUrl={activeLesson.imageUrl}
              transform={activeState.imageTransform}
              labels={activeLabels}
              progressMap={activeState.progress}
              isEditMode={isEditMode}
              isCropMode={editTab === 'image'}
              showCropGrid={showCropGrid}
              isReviewMode={isReviewMode}
              hideBoldGroups={activeState.hideBoldGroups}
              selectedLabelId={selectedLabelId}
              isEyedropperActive={isEyedropperActive}
              isAddMode={isAddMode}
              onInputChange={handleInputChange}
              onCheckAnswer={handleCheckAnswer}
              onToggleHint={handleToggleHint}
              onRevealAnswer={handleRevealAnswer}
              onSelectLabel={setSelectedLabelId}
              onUpdateLabelGeometry={handleUpdateLabel}
              onPickColorFromCanvas={handlePickColorFromCanvas}
              onAddLabelAtPercent={handleAddLabelAtPercent}
              onChangeTransform={handleChangeTransform}
            />

            {isEditMode && (
              <EditSidebar
                activeTab={editTab}
                onChangeTab={(tab) => {
                  setEditTab(tab);
                  setIsEyedropperActive(false);
                  setIsAddMode(false);
                }}
                selectedLabel={selectedLabel}
                transform={activeState.imageTransform}
                defaultCleanTransform={activeLesson.defaultTransform}
                showCropGrid={showCropGrid}
                onToggleCropGrid={() => setShowCropGrid((v) => !v)}
                isEyedropperActive={isEyedropperActive}
                onToggleEyedropper={() => {
                  setIsEyedropperActive((v) => !v);
                  setIsAddMode(false);
                }}
                isAddMode={isAddMode}
                onToggleAddMode={() => {
                  setIsAddMode((v) => !v);
                  setIsEyedropperActive(false);
                }}
                onUpdateLabel={handleUpdateLabel}
                onApplyColorToGroup={handleApplyColorToGroup}
                onDeleteLabel={handleDeleteLabel}
                onResetLessonLabels={handleResetLessonLabels}
                onChangeTransform={handleChangeTransform}
                onSaveChanges={handleSaveChanges}
                onCloseEditMode={() => {
                  setIsEditMode(false);
                  setIsEyedropperActive(false);
                  setIsAddMode(false);
                }}
                hasUnsavedIndicator={hasUnsavedEdit}
              />
            )}

            {/* Non-blocking ephemeral Toast */}
            {toastMessage && (
              <div
                role="status"
                aria-live="polite"
                className="absolute bottom-4 left-4 z-50 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg"
              >
                {toastMessage}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Google Sync & JSON Backup Modal */}
      <SyncModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        user={user}
        authLoading={authLoading}
        syncStatus={syncStatus}
        syncMessage={syncMessage}
        isCustomFirebase={firebaseMeta.isCustom}
        activeProjectId={firebaseMeta.projectId}
        customConfig={customConfig}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleSignOut={handleGoogleSignOut}
        onForceSync={handleForceSync}
        onSaveCustomFirebase={handleSaveCustomFirebase}
        onExportJson={() => {
          exportAppDataAsJson(appData);
          showToast('Đã tải xuống tệp sao lưu .JSON.');
        }}
        onImportJson={handleImportJson}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SkullAnatomyWorkspace />
    </ErrorBoundary>
  );
}
