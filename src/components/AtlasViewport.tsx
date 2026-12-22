import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Plus, Pipette, PlusCircle, Loader2 } from 'lucide-react';
import { AnatomyLabel, ImageTransform, LabelProgress } from '../types/anatomy';
import {
  clampNumber,
  renderProcessedAtlasToCanvas,
  sampleCanvasHexAtPercent,
} from '../utils/canvasProcessor';
import { LabelBox, ResizeHandle } from './LabelBox';
import { CropOverlay } from './CropOverlay';

interface AtlasViewportProps {
  lessonId: string;
  imageUrl: string;
  transform: ImageTransform;
  labels: AnatomyLabel[];
  progressMap: Record<string, LabelProgress>;
  isEditMode: boolean;
  isCropMode: boolean;
  showCropGrid: boolean;
  isReviewMode: boolean;
  hideBoldGroups: boolean;
  selectedLabelId: string | null;
  isEyedropperActive: boolean;
  isAddMode: boolean;
  onInputChange: (labelId: string, value: string) => void;
  onCheckAnswer: (labelId: string, value: string) => void;
  onToggleHint: (labelId: string) => void;
  onRevealAnswer: (labelId: string) => void;
  onSelectLabel: (labelId: string | null) => void;
  onUpdateLabelGeometry: (labelId: string, patch: Partial<AnatomyLabel>) => void;
  onPickColorFromCanvas: (hex: string) => void;
  onAddLabelAtPercent: (x: number, y: number, sampledBg: string) => void;
  onChangeTransform: (next: ImageTransform) => void;
}

const BASE_STAGE_WIDTH = 1040;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 4.0;

export const AtlasViewport: React.FC<AtlasViewportProps> = ({
  lessonId,
  imageUrl,
  transform,
  labels,
  progressMap,
  isEditMode,
  isCropMode,
  showCropGrid,
  isReviewMode,
  hideBoldGroups,
  selectedLabelId,
  isEyedropperActive,
  isAddMode,
  onInputChange,
  onCheckAnswer,
  onToggleHint,
  onRevealAnswer,
  onSelectLabel,
  onUpdateLabelGeometry,
  onPickColorFromCanvas,
  onAddLabelAtPercent,
  onChangeTransform,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: BASE_STAGE_WIDTH,
    height: Math.round(BASE_STAGE_WIDTH * (4 / 3)),
  });

  const [zoom, setZoom] = useState(0.75);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [hoverColor, setHoverColor] = useState<string | null>(null);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  zoomRef.current = zoom;
  panRef.current = pan;

  const dragStateRef = useRef<{
    type: 'pan' | 'label-move' | 'label-resize';
    startX: number;
    startY: number;
    initialPan?: { x: number; y: number };
    labelId?: string;
    handle?: ResizeHandle;
    initialLabel?: AnatomyLabel;
  } | null>(null);

  const pinchRef = useRef<{
    distance: number;
    zoom: number;
    pan: { x: number; y: number };
    midX: number;
    midY: number;
  } | null>(null);

  // Fit stage neatly inside viewport
  const fitToViewport = useCallback(
    (overrideSize?: { width: number; height: number }) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const s = overrideSize ?? stageSize;
      const vpW = vp.clientWidth;
      const vpH = vp.clientHeight;
      if (vpW <= 0 || vpH <= 0) return;

      const padding = vpW < 640 ? 12 : 36;
      const scaleW = (vpW - padding) / s.width;
      const scaleH = (vpH - padding) / s.height;
      // On mobile fit full width cleanly; on desktop fit cleanly within height/width
      const fitScale =
        vpW < 640
          ? clampNumber(scaleW, 0.34, 1.2)
          : clampNumber(Math.min(scaleW, scaleH), MIN_ZOOM, 1.15);

      const x = Math.round((vpW - s.width * fitScale) / 2);
      const y = vpW < 640 ? 12 : Math.max(14, Math.round((vpH - s.height * fitScale) / 2));
      setZoom(Math.round(fitScale * 100) / 100);
      setPan({ x, y });
    },
    [stageSize],
  );

  const zoomToCenter = useCallback(
    (nextZoomRaw: number, focalClientX?: number, focalClientY?: number) => {
      const vp = viewportRef.current;
      const nextZoom = Math.round(clampNumber(nextZoomRaw, 0.34, MAX_ZOOM) * 100) / 100;
      if (!vp) {
        setZoom(nextZoom);
        return;
      }
      const rect = vp.getBoundingClientRect();
      const fx = focalClientX !== undefined ? focalClientX - rect.left : rect.width / 2;
      const fy = focalClientY !== undefined ? focalClientY - rect.top : rect.height / 2;

      const prevZoom = zoomRef.current;
      const prevPan = panRef.current;

      const worldX = (fx - prevPan.x) / prevZoom;
      const worldY = (fy - prevPan.y) / prevZoom;

      const nextPanX = fx - worldX * nextZoom;
      const nextPanY = fy - worldY * nextZoom;

      setZoom(nextZoom);
      setPan({ x: Math.round(nextPanX), y: Math.round(nextPanY) });
    },
    [],
  );

  const setZoom100 = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) {
      setZoom(1);
      return;
    }
    const vpW = vp.clientWidth;
    const x = Math.round((vpW - stageSize.width) / 2);
    setZoom(1);
    setPan({ x: Math.min(24, x), y: 18 });
  }, [stageSize.width]);

  // Load Atlas photograph when lesson changes
  useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImageRef.current = img;
      setImageLoaded(true);
    };
    img.onerror = () => {
      setImageError(true);
    };
    img.src = imageUrl;

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [imageUrl]);

  // Render processed HTML5 Canvas whenever image, transform, or crop mode changes
  useEffect(() => {
    const img = loadedImageRef.current;
    const canvas = canvasRef.current;
    if (!imageLoaded || !img || !canvas) return;

    const { width, height } = renderProcessedAtlasToCanvas(canvas, img, transform, {
      showFullUncropped: isEditMode && isCropMode,
      maxWidth: 1440,
    });

    const aspect = width / height;
    const nextStageSize = {
      width: BASE_STAGE_WIDTH,
      height: Math.round(BASE_STAGE_WIDTH / aspect),
    };
    setStageSize((prev) =>
      prev.width === nextStageSize.width && prev.height === nextStageSize.height
        ? prev
        : nextStageSize,
    );
  }, [imageLoaded, transform, isEditMode, isCropMode]);

  // Auto-fit when switching lessons, first load, or viewport resizes significantly
  useEffect(() => {
    if (!imageLoaded) return;
    const timer = window.setTimeout(() => {
      fitToViewport();
    }, 30);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, imageLoaded, isCropMode]);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || !imageLoaded) return;
    let lastW = vp.clientWidth;
    let timer: number | null = null;
    const observer = new ResizeObserver((entries) => {
      const nextW = entries[0]?.contentRect.width ?? lastW;
      if (Math.abs(nextW - lastW) > 40) {
        lastW = nextW;
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(() => fitToViewport(), 80);
      }
    });
    observer.observe(vp);
    return () => {
      observer.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [imageLoaded, fitToViewport]);

  // Smooth Wheel / Ctrl+Wheel zoom (non-passive listener so page doesn't jump)
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const deltaFactor = e.ctrlKey ? -e.deltaY * 0.008 : -e.deltaY * 0.0018;
      const nextZoom = zoomRef.current * (1 + clampNumber(deltaFactor, -0.25, 0.25));
      zoomToCenter(nextZoom, e.clientX, e.clientY);
    };

    vp.addEventListener('wheel', handleWheel, { passive: false });
    return () => vp.removeEventListener('wheel', handleWheel);
  }, [zoomToCenter]);

  // Touch pinch-to-zoom & single-finger pan
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    let singleTouchStart: { x: number; y: number; panX: number; panY: number } | null = null;

    const getTouchDist = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.closest('button'))) {
        return;
      }

      if (e.touches.length === 2) {
        singleTouchStart = null;
        const [t1, t2] = [e.touches[0], e.touches[1]];
        pinchRef.current = {
          distance: getTouchDist(t1, t2),
          zoom: zoomRef.current,
          pan: { ...panRef.current },
          midX: (t1.clientX + t2.clientX) / 2,
          midY: (t1.clientY + t2.clientY) / 2,
        };
      } else if (e.touches.length === 1 && !isEditMode) {
        const t = e.touches[0];
        singleTouchStart = {
          x: t.clientX,
          y: t.clientY,
          panX: panRef.current.x,
          panY: panRef.current.y,
        };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current) {
        e.preventDefault();
        const [t1, t2] = [e.touches[0], e.touches[1]];
        const dist = getTouchDist(t1, t2);
        const ratio = dist / Math.max(1, pinchRef.current.distance);
        const nextZoom = clampNumber(pinchRef.current.zoom * ratio, MIN_ZOOM, MAX_ZOOM);

        const rect = vp.getBoundingClientRect();
        const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
        const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
        const origMidX = pinchRef.current.midX - rect.left;
        const origMidY = pinchRef.current.midY - rect.top;

        const worldX = (origMidX - pinchRef.current.pan.x) / pinchRef.current.zoom;
        const worldY = (origMidY - pinchRef.current.pan.y) / pinchRef.current.zoom;

        setZoom(Math.round(nextZoom * 100) / 100);
        setPan({
          x: Math.round(midX - worldX * nextZoom),
          y: Math.round(midY - worldY * nextZoom),
        });
      } else if (e.touches.length === 1 && singleTouchStart) {
        const t = e.touches[0];
        const dx = t.clientX - singleTouchStart.x;
        const dy = t.clientY - singleTouchStart.y;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          e.preventDefault();
          setPan({
            x: Math.round(singleTouchStart.panX + dx),
            y: Math.round(singleTouchStart.panY + dy),
          });
        }
      }
    };

    const onTouchEnd = () => {
      pinchRef.current = null;
      singleTouchStart = null;
    };

    vp.addEventListener('touchstart', onTouchStart, { passive: true });
    vp.addEventListener('touchmove', onTouchMove, { passive: false });
    vp.addEventListener('touchend', onTouchEnd);
    return () => {
      vp.removeEventListener('touchstart', onTouchStart);
      vp.removeEventListener('touchmove', onTouchMove);
      vp.removeEventListener('touchend', onTouchEnd);
    };
  }, [isEditMode]);

  // Global pointer move/up for panning, label dragging, and label resizing
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;

      if (drag.type === 'pan' && drag.initialPan) {
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        setPan({
          x: Math.round(drag.initialPan.x + dx),
          y: Math.round(drag.initialPan.y + dy),
        });
        return;
      }

      const stage = stageRef.current;
      if (!stage || !drag.labelId || !drag.initialLabel) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dxPct = ((e.clientX - drag.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - drag.startY) / rect.height) * 100;
      const orig = drag.initialLabel;

      if (drag.type === 'label-move') {
        const nextX = clampNumber(orig.x + dxPct, 0, 100 - orig.width);
        const nextY = clampNumber(orig.y + dyPct, 0, 100 - orig.height);
        onUpdateLabelGeometry(drag.labelId, {
          x: Math.round(nextX * 100) / 100,
          y: Math.round(nextY * 100) / 100,
        });
      } else if (drag.type === 'label-resize' && drag.handle) {
        let { x, y, width, height } = orig;
        const h = drag.handle;

        if (h.includes('e')) {
          width = clampNumber(orig.width + dxPct, 3, 100 - orig.x);
        }
        if (h.includes('s')) {
          height = clampNumber(orig.height + dyPct, 1.2, 100 - orig.y);
        }
        if (h.includes('w')) {
          const maxDelta = orig.width - 3;
          const clampedDx = clampNumber(dxPct, -orig.x, maxDelta);
          x = orig.x + clampedDx;
          width = orig.width - clampedDx;
        }
        if (h.includes('n')) {
          const maxDelta = orig.height - 1.2;
          const clampedDy = clampNumber(dyPct, -orig.y, maxDelta);
          y = orig.y + clampedDy;
          height = orig.height - clampedDy;
        }

        onUpdateLabelGeometry(drag.labelId, {
          x: Math.round(x * 100) / 100,
          y: Math.round(y * 100) / 100,
          width: Math.round(width * 100) / 100,
          height: Math.round(height * 100) / 100,
        });
      }
    };

    const handlePointerUp = () => {
      if (dragStateRef.current) {
        dragStateRef.current = null;
        setIsPanning(false);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onUpdateLabelGeometry]);

  const handleViewportPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.button !== 1) return;
    if (isEyedropperActive || isAddMode) return;

    dragStateRef.current = {
      type: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      initialPan: { ...panRef.current },
    };
    setIsPanning(true);
  };

  const handleStageClick = (e: React.MouseEvent) => {
    if (!isEditMode || isCropMode) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const rect = stage.getBoundingClientRect();
    const xPct = clampNumber(((e.clientX - rect.left) / rect.width) * 100, 0, 99.9);
    const yPct = clampNumber(((e.clientY - rect.top) / rect.height) * 100, 0, 99.9);

    if (isEyedropperActive) {
      e.stopPropagation();
      const sampled = sampleCanvasHexAtPercent(canvas, xPct, yPct);
      if (sampled) {
        onPickColorFromCanvas(sampled);
      }
      return;
    }

    if (isAddMode) {
      e.stopPropagation();
      const sampled = sampleCanvasHexAtPercent(canvas, xPct, yPct) ?? '#eef1f4';
      onAddLabelAtPercent(
        Math.round(clampNumber(xPct - 6, 0, 86) * 10) / 10,
        Math.round(clampNumber(yPct - 1, 0, 97) * 10) / 10,
        sampled,
      );
      return;
    }

    // Clicked empty canvas area -> clear selection
    if (e.target === canvas || e.target === stage) {
      onSelectLabel(null);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent) => {
    if (!isEyedropperActive || !stageRef.current || !canvasRef.current) {
      if (hoverColor) setHoverColor(null);
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = clampNumber(((e.clientX - rect.left) / rect.width) * 100, 0, 99.9);
    const yPct = clampNumber(((e.clientY - rect.top) / rect.height) * 100, 0, 99.9);
    const hex = sampleCanvasHexAtPercent(canvasRef.current, xPct, yPct);
    setHoverColor(hex);
  };

  const handleStartLabelDrag = useCallback(
    (labelId: string, e: React.PointerEvent) => {
      const target = labels.find((l) => l.id === labelId);
      if (!target) return;
      dragStateRef.current = {
        type: 'label-move',
        startX: e.clientX,
        startY: e.clientY,
        labelId,
        initialLabel: { ...target },
      };
    },
    [labels],
  );

  const handleStartLabelResize = useCallback(
    (labelId: string, handle: ResizeHandle, e: React.PointerEvent) => {
      const target = labels.find((l) => l.id === labelId);
      if (!target) return;
      dragStateRef.current = {
        type: 'label-resize',
        startX: e.clientX,
        startY: e.clientY,
        labelId,
        handle,
        initialLabel: { ...target },
      };
    },
    [labels],
  );

  // Auto-center focused input on mobile / tablet above virtual keyboard
  const handleInputFocus = useCallback((labelId: string) => {
    const vp = viewportRef.current;
    const lbl = labels.find((l) => l.id === labelId);
    if (!vp || !lbl) return;

    const isCompactDevice = window.innerWidth < 1024;
    if (!isCompactDevice) return;

    const vpW = vp.clientWidth;
    const vpH = vp.clientHeight;
    const targetZoom = Math.max(zoomRef.current, vpW < 640 ? 1.15 : 1.0);
    const labelCenterX = ((lbl.x + lbl.width / 2) / 100) * stageSize.width;
    const labelCenterY = ((lbl.y + lbl.height / 2) / 100) * stageSize.height;

    setZoom(targetZoom);
    setPan({
      x: Math.round(vpW / 2 - labelCenterX * targetZoom),
      y: Math.round(vpH * 0.34 - labelCenterY * targetZoom),
    });
  }, [labels, stageSize.height, stageSize.width]);

  const visibleLabels = labels.filter((lbl) => {
    if (isEditMode) return true;
    if (isReviewMode) return false;
    if (lbl.isBoldGroup && !hideBoldGroups) return false;
    return true;
  });

  const cursorClass = isEyedropperActive || isAddMode
    ? 'cursor-crosshair'
    : isPanning
      ? 'cursor-grabbing'
      : 'cursor-grab';

  return (
    <div
      ref={viewportRef}
      data-testid="atlas-viewport"
      data-zoom={Math.round(zoom * 100)}
      onPointerDown={handleViewportPointerDown}
      className={`relative flex-1 w-full h-full overflow-hidden bg-slate-200/70 select-none ${cursorClass}`}
      style={{ touchAction: 'none' }}
    >
      {/* Active Tool Banner inside viewport (only when Eyedropper or Add Mode is active) */}
      {isEditMode && !isCropMode && (isEyedropperActive || isAddMode) && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-md"
        >
          {isEyedropperActive ? (
            <>
              <Pipette className="w-3.5 h-3.5 text-sky-400" />
              <span>Nhấp vào vùng nền trên ảnh để hút màu</span>
              {hoverColor && (
                <span className="inline-flex items-center gap-1.5 pl-2 border-l border-slate-700 font-mono-nums">
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-white/60"
                    style={{ backgroundColor: hoverColor }}
                  />
                  {hoverColor}
                </span>
              )}
            </>
          ) : (
            <>
              <PlusCircle className="w-3.5 h-3.5 text-sky-400" />
              <span>Nhấp lên ảnh tại vị trí chữ muốn thêm ô nhãn mới</span>
            </>
          )}
        </div>
      )}

      {/* Loading / Error State */}
      {!imageLoaded && !imageError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-600 z-20">
          <Loader2 className="w-6 h-6 animate-spin text-sky-600" />
          <span className="text-sm font-medium">Đang xử lý ảnh Atlas trên Canvas...</span>
        </div>
      )}

      {imageError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-rose-700 p-6 text-center z-20">
          <p className="text-sm font-semibold">Không thể tải hình ảnh Atlas gốc.</p>
          <p className="text-xs text-slate-600">Vui lòng tải lại trang hoặc chọn bài tập khác.</p>
        </div>
      )}

      {/* Zoomable & Pannable Atlas Stage */}
      <div
        ref={stageRef}
        onClick={handleStageClick}
        onPointerMove={handleStagePointerMove}
        style={{
          width: `${stageSize.width}px`,
          height: `${stageSize.height}px`,
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
        className="relative bg-white shadow-md ring-1 ring-slate-300/80 rounded-[2px] will-change-transform"
      >
        <canvas
          ref={canvasRef}
          data-testid="atlas-canvas"
          className="block w-full h-full pointer-events-none"
        />

        {/* Interactive Crop & Deskew Grid Overlay */}
        {isEditMode && isCropMode && imageLoaded && (
          <CropOverlay
            transform={transform}
            showGrid={showCropGrid}
            onChangeTransform={onChangeTransform}
          />
        )}

        {/* Overlaid Label Mask & Input Boxes */}
        {imageLoaded && !(isEditMode && isCropMode) && (
          <div className="absolute inset-0">
            {visibleLabels.map((lbl) => (
              <LabelBox
                key={lbl.id}
                label={lbl}
                progress={progressMap[lbl.id]}
                isEditMode={isEditMode}
                isSelected={lbl.id === selectedLabelId}
                isEyedropperActive={isEyedropperActive}
                isAddMode={isAddMode}
                onInputChange={onInputChange}
                onCheckAnswer={onCheckAnswer}
                onToggleHint={onToggleHint}
                onRevealAnswer={onRevealAnswer}
                onInputFocus={handleInputFocus}
                onSelectInEdit={(id) => onSelectLabel(id)}
                onStartDrag={handleStartLabelDrag}
                onStartResize={handleStartLabelResize}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom-right Zoom Controls */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-3 right-3 z-40 flex items-center gap-1 bg-white/95 backdrop-blur border border-slate-200 rounded-lg shadow-sm p-1"
      >
        <button
          type="button"
          onClick={() => zoomToCenter(zoomRef.current - 0.2)}
          aria-label="Thu nhỏ ảnh"
          title="Thu nhỏ (-)"
          className="w-8 h-8 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>

        <span
          className="font-mono-nums text-xs font-semibold text-slate-800 w-12 text-center select-none"
          aria-label="Tỷ lệ phóng to hiện tại"
        >
          {Math.round(zoom * 100)}%
        </span>

        <button
          type="button"
          onClick={() => zoomToCenter(zoomRef.current + 0.2)}
          aria-label="Phóng to ảnh"
          title="Phóng to (+)"
          className="w-8 h-8 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-slate-200 mx-0.5" aria-hidden="true" />

        <button
          type="button"
          onClick={() => fitToViewport()}
          aria-label="Vừa màn hình"
          title="Vừa màn hình (Fit)"
          className="px-2.5 h-8 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors inline-flex items-center gap-1 whitespace-nowrap"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Vừa màn hình</span>
        </button>

        <button
          type="button"
          onClick={setZoom100}
          aria-label="Phóng to 100%"
          title="Tỷ lệ 100%"
          className="px-2 h-8 rounded-md font-mono-nums text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
        >
          100%
        </button>
      </div>
    </div>
  );
};
