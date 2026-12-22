import React from 'react';
import { BookOpen, CheckCircle2, X } from 'lucide-react';
import { LessonDefinition, LessonId, LessonUserState } from '../types/anatomy';

interface LessonStat {
  correct: number;
  total: number;
  percent: number;
}

interface SidebarNavProps {
  lessons: LessonDefinition[];
  activeLessonId: LessonId;
  lessonStates: Record<LessonId, LessonUserState>;
  onSelectLesson: (id: LessonId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function computeLessonStat(
  lesson: LessonDefinition,
  state: LessonUserState,
): LessonStat {
  const labels = state.customLabels?.length ? state.customLabels : lesson.defaultLabels;
  const activeLabels = state.hideBoldGroups
    ? labels
    : labels.filter((lbl) => !lbl.isBoldGroup);
  const total = activeLabels.length;
  let correct = 0;
  for (const lbl of activeLabels) {
    if (state.progress[lbl.id]?.status === 'correct') {
      correct += 1;
    }
  }
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { correct, total, percent };
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  lessons,
  activeLessonId,
  lessonStates,
  onSelectLesson,
  mobileOpen,
  onCloseMobile,
}) => {
  const statsByLesson = lessons.map((lesson) => ({
    lesson,
    stat: computeLessonStat(lesson, lessonStates[lesson.id]),
  }));

  const overallCorrect = statsByLesson.reduce((sum, item) => sum + item.stat.correct, 0);
  const overallTotal = statsByLesson.reduce((sum, item) => sum + item.stat.total, 0);
  const overallPercent = overallTotal > 0 ? Math.round((overallCorrect / overallTotal) * 100) : 0;

  const navContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-sky-700">Atlas Netter · Phần Đầu</p>
          <h2 className="text-base font-bold text-slate-900 mt-0.5">
            Danh sách 5 bài tập
          </h2>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Đóng danh sách bài tập"
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-baseline justify-between text-xs mb-1.5">
          <span className="font-medium text-slate-600">Tiến độ toàn khóa</span>
          <span className="font-mono-nums font-semibold text-slate-900">
            {overallCorrect} / {overallTotal} · {overallPercent}%
          </span>
        </div>
        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-sky-600 rounded-full transition-all duration-300"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </div>

      <nav aria-label="Danh sách bài giải phẫu xương sọ" className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {statsByLesson.map(({ lesson, stat }) => {
          const isActive = lesson.id === activeLessonId;
          const isComplete = stat.total > 0 && stat.correct === stat.total;

          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => {
                onSelectLesson(lesson.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors ${
                isActive
                  ? 'bg-sky-50/90 border-sky-300 text-slate-900'
                  : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200 text-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-sky-700">
                  Bài {lesson.order}
                </span>
                <span className="font-mono-nums text-xs text-slate-500 flex items-center gap-1 shrink-0">
                  {isComplete && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  )}
                  {stat.correct}/{stat.total}
                </span>
              </div>
              <p className={`text-sm font-semibold mt-0.5 leading-snug ${isActive ? 'text-slate-950' : 'text-slate-800'}`}>
                {lesson.title.replace(/^Bài \d+:\s*/, '')}
              </p>
              <div className="mt-2 h-1 w-full bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isComplete ? 'bg-emerald-500' : isActive ? 'bg-sky-600' : 'bg-slate-400'
                  }`}
                  style={{ width: `${stat.percent}%` }}
                />
              </div>
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-3.5 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
        <div className="flex items-center gap-1.5 text-slate-700 font-medium mb-1">
          <BookOpen className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
          <span>Mẹo chấm điểm tiếng Việt</span>
        </div>
        Không cần phân biệt hoa/thường, dấu tiếng Việt hay dấu gạch nối. Gõ đủ từ rồi nhấn Enter hoặc nút ✓.
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-200 h-full overflow-hidden">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full shadow-xl border-r border-slate-200">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
