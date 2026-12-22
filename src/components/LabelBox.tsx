import React, { useEffect, useRef, useState } from 'react';
import { Check, Eye, Lightbulb } from 'lucide-react';
import { AnatomyLabel, LabelProgress } from '../types/anatomy';
import { getFirstLetterHint } from '../utils/grading';

export type ResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface LabelBoxProps {
  label: AnatomyLabel;
  progress: LabelProgress | undefined;
  isEditMode: boolean;
  isSelected: boolean;
  isEyedropperActive: boolean;
  isAddMode: boolean;
  onInputChange: (labelId: string, value: string) => void;
  onCheckAnswer: (labelId: string, value: string) => void;
  onToggleHint: (labelId: string) => void;
  onRevealAnswer: (labelId: string) => void;
  onInputFocus: (labelId: string, el: HTMLInputElement) => void;
  onSelectInEdit: (labelId: string) => void;
  onStartDrag: (labelId: string, e: React.PointerEvent) => void;
  onStartResize: (labelId: string, handle: ResizeHandle, e: React.PointerEvent) => void;
}

const RESIZE_HANDLES: { handle: ResizeHandle; className: string; cursor: string }[] = [
  { handle: 'nw', className: '-top-1.5 -left-1.5', cursor: 'nwse-resize' },
  { handle: 'n', className: '-top-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
  { handle: 'ne', className: '-top-1.5 -right-1.5', cursor: 'nesw-resize' },
  { handle: 'e', className: 'top-1/2 -right-1.5 -translate-y-1/2', cursor: 'ew-resize' },
  { handle: 'se', className: '-bottom-1.5 -right-1.5', cursor: 'nwse-resize' },
  { handle: 's', className: '-bottom-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
  { handle: 'sw', className: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize' },
  { handle: 'w', className: 'top-1/2 -left-1.5 -translate-y-1/2', cursor: 'ew-resize' },
];

export const LabelBox: React.FC<LabelBoxProps> = React.memo(
  ({
    label,
    progress,
    isEditMode,
    isSelected,
    isEyedropperActive,
    isAddMode,
    onInputChange,
    onCheckAnswer,
    onToggleHint,
    onRevealAnswer,
    onInputFocus,
    onSelectInEdit,
    onStartDrag,
    onStartResize,
  }) => {
    const value = progress?.value ?? '';
    const status = progress?.status ?? 'idle';
    const hintShown = progress?.hintShown ?? false;
    const revealed = progress?.revealed ?? false;

    const [isFocused, setIsFocused] = useState(false);
    const [shakeKey, setShakeKey] = useState(0);
    const prevStatusRef = useRef(status);

    useEffect(() => {
      if (status === 'wrong' && prevStatusRef.current !== 'wrong') {
        setShakeKey((k) => k + 1);
      }
      prevStatusRef.current = status;
    }, [status]);

    const handleTriggerCheck = () => {
      if (status === 'wrong') {
        setShakeKey((k) => k + 1);
      }
      onCheckAnswer(label.id, value);
    };

    const alignClass =
      label.align === 'right'
        ? 'text-right'
        : label.align === 'center'
          ? 'text-center'
          : 'text-left';

    // Edit Mode rendering: draggable, resizable mask box
    if (isEditMode) {
      const pointerClass =
        isEyedropperActive || isAddMode
          ? 'pointer-events-none'
          : 'pointer-events-auto cursor-move';

      return (
        <div
          data-testid={`edit-label-${label.id}`}
          onPointerDown={(e) => {
            if (isEyedropperActive || isAddMode) return;
            e.stopPropagation();
            onSelectInEdit(label.id);
            onStartDrag(label.id, e);
          }}
          style={{
            left: `${label.x}%`,
            top: `${label.y}%`,
            width: `${label.width}%`,
            height: `${label.height}%`,
            backgroundColor: label.bgColor,
          }}
          className={`absolute select-none rounded-[3px] flex items-center px-1.5 transition-shadow ${pointerClass} ${
            isSelected
              ? 'z-30 ring-2 ring-sky-600 shadow-md'
              : 'z-10 border border-dashed border-sky-600/70 hover:border-sky-700 hover:z-20'
          }`}
        >
          <span
            className={`w-full truncate text-[10px] leading-tight font-medium text-slate-900/90 ${alignClass} ${
              label.isBoldGroup ? 'font-bold underline decoration-sky-600/60' : ''
            }`}
            title={label.answer}
          >
            {label.answer}
          </span>

          {isSelected &&
            !isEyedropperActive &&
            !isAddMode &&
            RESIZE_HANDLES.map(({ handle, className, cursor }) => (
              <div
                key={handle}
                role="slider"
                aria-label={`Thay đổi kích thước góc ${handle}`}
                aria-valuenow={Math.round(label.width)}
                tabIndex={-1}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onStartResize(label.id, handle, e);
                }}
                style={{ cursor }}
                className={`absolute w-2.5 h-2.5 bg-white border-2 border-sky-600 rounded-[2px] z-40 ${className}`}
              />
            ))}
        </div>
      );
    }

    // Study Mode rendering: opaque background mask covering original text + compact input & check button
    const isCorrect = status === 'correct';
    const isWrong = status === 'wrong';

    const borderStyle = isCorrect
      ? 'border-emerald-500 bg-emerald-50/95'
      : isWrong
        ? 'border-rose-500 bg-rose-50/95'
        : isFocused
          ? 'border-sky-600 ring-2 ring-sky-500/25'
          : 'border-slate-400/55 hover:border-sky-500/80';

    const showAuxTools = isWrong || hintShown || revealed;

    return (
      <div
        key={shakeKey > 0 ? `${label.id}-s${shakeKey}` : label.id}
        data-testid={`study-label-${label.id}`}
        data-status={status}
        style={{
          left: `${label.x}%`,
          top: `${label.y}%`,
          width: `${label.width}%`,
          height: `${label.height}%`,
          backgroundColor: isCorrect || isWrong ? undefined : label.bgColor,
        }}
        className={`absolute rounded-[3px] border transition-colors ${borderStyle} ${
          isFocused || showAuxTools ? 'z-30' : 'z-10'
        } ${shakeKey > 0 && isWrong ? 'animate-label-shake' : ''}`}
      >
        <div className="w-full h-full flex items-center gap-0.5 px-1">
          <input
            type="text"
            value={value}
            readOnly={isCorrect}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label={`Điền nhãn giải phẫu ${label.group ? `nhóm ${label.group}` : ''} (${label.id})`}
            placeholder={isFocused ? 'Gõ tên...' : ''}
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onFocus={(e) => {
              setIsFocused(true);
              onInputFocus(label.id, e.currentTarget);
            }}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => onInputChange(label.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleTriggerCheck();
              }
            }}
            className={`w-full min-w-0 h-full bg-transparent outline-none text-[11px] leading-none font-medium placeholder:text-slate-400/80 ${alignClass} ${
              isCorrect
                ? 'text-emerald-900 font-semibold'
                : isWrong
                  ? 'text-rose-900'
                  : 'text-slate-900'
            }`}
          />

          {isCorrect ? (
            <span
              className="shrink-0 w-4 h-4 rounded-sm bg-emerald-600 text-white flex items-center justify-center"
              aria-label="Đúng"
              title={`Chính xác: ${label.answer}`}
            >
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
          ) : (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleTriggerCheck();
              }}
              aria-label={`Kiểm tra ô ${label.id}`}
              title="Kiểm tra (Enter)"
              className={`shrink-0 w-4 h-4 rounded-sm flex items-center justify-center transition-colors ${
                isWrong
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : isFocused || value.trim().length > 0
                    ? 'bg-sky-600 text-white hover:bg-sky-700'
                    : 'bg-slate-900/12 text-slate-700 hover:bg-sky-600 hover:text-white'
              }`}
            >
              <Check className="w-2.5 h-2.5 stroke-[2.75]" />
            </button>
          )}
        </div>

        {/* Wrong-answer helper micro-toolbar: Hint (💡) & Reveal (👁) */}
        {isWrong && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className={`absolute top-1/2 -translate-y-1/2 flex items-center gap-0.5 bg-white border border-rose-200 rounded shadow-sm p-0.5 z-40 ${
              label.x > 65 ? 'right-full mr-1' : 'left-full ml-1'
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleHint(label.id)}
              aria-label={`Gợi ý chữ cái đầu cho ô ${label.id}`}
              title="Gợi ý chữ cái đầu"
              className={`w-5 h-5 rounded-sm flex items-center justify-center transition-colors ${
                hintShown
                  ? 'bg-amber-100 text-amber-800'
                  : 'text-amber-600 hover:bg-amber-50'
              }`}
            >
              <Lightbulb className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onRevealAnswer(label.id)}
              aria-label={`Xem đáp án ô ${label.id}`}
              title="Xem đáp án"
              className={`w-5 h-5 rounded-sm flex items-center justify-center transition-colors ${
                revealed
                  ? 'bg-sky-100 text-sky-800'
                  : 'text-sky-600 hover:bg-sky-50'
              }`}
            >
              <Eye className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Hint or Revealed Answer popover */}
        {!isCorrect && (hintShown || revealed) && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-0 top-full mt-1 z-50 max-w-[230px] px-2 py-1 rounded bg-slate-900 text-white text-[11px] leading-snug shadow-lg whitespace-nowrap"
          >
            {revealed ? (
              <span>
                Đáp án: <strong className="text-sky-300">{label.answer}</strong>
              </span>
            ) : (
              <span>
                Gợi ý: <strong className="text-amber-300">{getFirstLetterHint(label.answer)}</strong>
              </span>
            )}
          </div>
        )}
      </div>
    );
  },
);

LabelBox.displayName = 'LabelBox';
