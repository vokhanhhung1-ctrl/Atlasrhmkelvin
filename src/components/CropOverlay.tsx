import React, { useRef } from 'react';
import { ImageTransform } from '../types/anatomy';
import { clampTransform } from '../utils/canvasProcessor';

type CropEdge = 'top' | 'bottom' | 'left' | 'right' | 'tl' | 'tr' | 'bl' | 'br';

interface CropOverlayProps {
  transform: ImageTransform;
  showGrid: boolean;
  onChangeTransform: (next: ImageTransform) => void;
}

export const CropOverlay: React.FC<CropOverlayProps> = ({
  transform,
  showGrid,
  onChangeTransform,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const startDragEdge = (edge: CropEdge, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const initial = { ...transform };

    const handleMove = (moveEvent: PointerEvent) => {
      const dxPct = ((moveEvent.clientX - startX) / rect.width) * 100;
      const dyPct = ((moveEvent.clientY - startY) / rect.height) * 100;

      const updated: ImageTransform = { ...initial };
      if (edge === 'top' || edge === 'tl' || edge === 'tr') {
        updated.cropTop = initial.cropTop + dyPct;
      }
      if (edge === 'bottom' || edge === 'bl' || edge === 'br') {
        updated.cropBottom = initial.cropBottom - dyPct;
      }
      if (edge === 'left' || edge === 'tl' || edge === 'bl') {
        updated.cropLeft = initial.cropLeft + dxPct;
      }
      if (edge === 'right' || edge === 'tr' || edge === 'br') {
        updated.cropRight = initial.cropRight - dxPct;
      }

      onChangeTransform(clampTransform(updated));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const { cropTop, cropRight, cropBottom, cropLeft } = transform;
  const widthPct = Math.max(20, 100 - cropLeft - cropRight);
  const heightPct = Math.max(20, 100 - cropTop - cropBottom);

  return (
    <div ref={containerRef} className="absolute inset-0 z-30 pointer-events-none select-none">
      {/* Darkened outside masks */}
      <div
        className="absolute top-0 left-0 right-0 bg-slate-950/50"
        style={{ height: `${cropTop}%` }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 bg-slate-950/50"
        style={{ height: `${cropBottom}%` }}
      />
      <div
        className="absolute left-0 bg-slate-950/50"
        style={{ top: `${cropTop}%`, bottom: `${cropBottom}%`, width: `${cropLeft}%` }}
      />
      <div
        className="absolute right-0 bg-slate-950/50"
        style={{ top: `${cropTop}%`, bottom: `${cropBottom}%`, width: `${cropRight}%` }}
      />

      {/* Interactive Crop Frame */}
      <div
        data-testid="crop-frame"
        style={{
          top: `${cropTop}%`,
          left: `${cropLeft}%`,
          width: `${widthPct}%`,
          height: `${heightPct}%`,
        }}
        className="absolute border-2 border-sky-500 shadow-[0_0_0_1px_rgba(255,255,255,0.8)]"
      >
        {/* Deskew alignment grid */}
        {showGrid && (
          <div className="absolute inset-0 pointer-events-none">
            {[20, 40, 60, 80].map((pct) => (
              <React.Fragment key={pct}>
                <div
                  className="absolute left-0 right-0 border-t border-sky-400/55"
                  style={{ top: `${pct}%` }}
                />
                <div
                  className="absolute top-0 bottom-0 border-l border-sky-400/55"
                  style={{ left: `${pct}%` }}
                />
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Draggable Edges */}
        <div
          role="slider"
          aria-label="Kéo mép cắt trên"
          aria-valuenow={Math.round(cropTop)}
          tabIndex={0}
          onPointerDown={(e) => startDragEdge('top', e)}
          className="pointer-events-auto absolute -top-2 left-4 right-4 h-4 cursor-ns-resize flex items-center justify-center"
        >
          <span className="w-10 h-1.5 rounded-full bg-sky-500 border border-white shadow" />
        </div>
        <div
          role="slider"
          aria-label="Kéo mép cắt dưới"
          aria-valuenow={Math.round(cropBottom)}
          tabIndex={0}
          onPointerDown={(e) => startDragEdge('bottom', e)}
          className="pointer-events-auto absolute -bottom-2 left-4 right-4 h-4 cursor-ns-resize flex items-center justify-center"
        >
          <span className="w-10 h-1.5 rounded-full bg-sky-500 border border-white shadow" />
        </div>
        <div
          role="slider"
          aria-label="Kéo mép cắt trái"
          aria-valuenow={Math.round(cropLeft)}
          tabIndex={0}
          onPointerDown={(e) => startDragEdge('left', e)}
          className="pointer-events-auto absolute -left-2 top-4 bottom-4 w-4 cursor-ew-resize flex items-center justify-center"
        >
          <span className="h-10 w-1.5 rounded-full bg-sky-500 border border-white shadow" />
        </div>
        <div
          role="slider"
          aria-label="Kéo mép cắt phải"
          aria-valuenow={Math.round(cropRight)}
          tabIndex={0}
          onPointerDown={(e) => startDragEdge('right', e)}
          className="pointer-events-auto absolute -right-2 top-4 bottom-4 w-4 cursor-ew-resize flex items-center justify-center"
        >
          <span className="h-10 w-1.5 rounded-full bg-sky-500 border border-white shadow" />
        </div>

        {/* Draggable Corners */}
        <div
          onPointerDown={(e) => startDragEdge('tl', e)}
          aria-label="Kéo góc cắt trên trái"
          className="pointer-events-auto absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-sky-600 rounded-sm cursor-nwse-resize shadow"
        />
        <div
          onPointerDown={(e) => startDragEdge('tr', e)}
          aria-label="Kéo góc cắt trên phải"
          className="pointer-events-auto absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-sky-600 rounded-sm cursor-nesw-resize shadow"
        />
        <div
          onPointerDown={(e) => startDragEdge('bl', e)}
          aria-label="Kéo góc cắt dưới trái"
          className="pointer-events-auto absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-sky-600 rounded-sm cursor-nesw-resize shadow"
        />
        <div
          onPointerDown={(e) => startDragEdge('br', e)}
          aria-label="Kéo góc cắt dưới phải"
          className="pointer-events-auto absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-sky-600 rounded-sm cursor-nwse-resize shadow"
        />
      </div>
    </div>
  );
};
