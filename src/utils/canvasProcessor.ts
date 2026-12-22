import { ImageTransform } from '../types/anatomy';

export const DEFAULT_RAW_TRANSFORM: ImageTransform = {
  cropTop: 0,
  cropRight: 0,
  cropBottom: 0,
  cropLeft: 0,
  rotation: 0,
  brightness: 100,
  contrast: 100,
  paperClean: 0,
};

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampTransform(t: Partial<ImageTransform>): ImageTransform {
  const cropTop = clampNumber(t.cropTop ?? 0, 0, 45);
  const cropBottom = clampNumber(t.cropBottom ?? 0, 0, 45);
  const cropLeft = clampNumber(t.cropLeft ?? 0, 0, 45);
  const cropRight = clampNumber(t.cropRight ?? 0, 0, 45);

  // Ensure crop box always retains at least 20% width and height
  const safeBottom = cropTop + cropBottom > 80 ? Math.max(0, 80 - cropTop) : cropBottom;
  const safeRight = cropLeft + cropRight > 80 ? Math.max(0, 80 - cropLeft) : cropRight;

  return {
    cropTop: Math.round(cropTop * 10) / 10,
    cropRight: Math.round(safeRight * 10) / 10,
    cropBottom: Math.round(safeBottom * 10) / 10,
    cropLeft: Math.round(cropLeft * 10) / 10,
    rotation: Math.round(clampNumber(t.rotation ?? 0, -10, 10) * 10) / 10,
    brightness: Math.round(clampNumber(t.brightness ?? 100, 50, 180)),
    contrast: Math.round(clampNumber(t.contrast ?? 100, 50, 200)),
    paperClean: Math.round(clampNumber(t.paperClean ?? 0, 0, 100)),
  };
}

export interface CroppedRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  aspectRatio: number;
}

export function computeCroppedDimensions(
  naturalWidth: number,
  naturalHeight: number,
  transform: ImageTransform,
): CroppedRect {
  const safe = clampTransform(transform);
  const sx = (safe.cropLeft / 100) * naturalWidth;
  const sy = (safe.cropTop / 100) * naturalHeight;
  const sw = Math.max(1, naturalWidth * (1 - (safe.cropLeft + safe.cropRight) / 100));
  const sh = Math.max(1, naturalHeight * (1 - (safe.cropTop + safe.cropBottom) / 100));
  return {
    sx,
    sy,
    sw,
    sh,
    aspectRatio: sw / sh,
  };
}

/**
 * Applies selective paper-shadow whitening without washing out colored Netter bone illustrations
 * or black annotation leader lines.
 */
export function applyPaperCleanPixelFilter(
  data: Uint8ClampedArray,
  strength: number,
): void {
  const factor = clampNumber(strength, 0, 100) / 100;
  if (factor <= 0.01) return;

  // Target crisp e-book paper tone (#F8FAFC -> 248, 250, 252)
  const targetR = 248;
  const targetG = 250;
  const targetB = 252;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const max = r > g ? (r > b ? r : b) : (g > b ? g : b);
    const min = r < g ? (r < b ? r : b) : (g < b ? g : b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    // 1. Keep black leader lines & dark text crisp
    if (lum < 95 && sat < 0.25) {
      const darken = 1 - factor * 0.18;
      data[i] = Math.max(0, Math.round(r * darken));
      data[i + 1] = Math.max(0, Math.round(g * darken));
      data[i + 2] = Math.max(0, Math.round(b * darken));
      continue;
    }

    // 2. Lift shadowed neutral paper regions (low saturation, bright-to-mid gray)
    if (sat < 0.16 && lum > 142) {
      // Smooth weight ramp from lum 142..210 and sat 0.16..0
      const lumWeight = Math.min(1, (lum - 142) / 58);
      const satWeight = Math.min(1, (0.16 - sat) / 0.12);
      const blend = factor * lumWeight * satWeight * 0.85;

      data[i] = Math.min(255, Math.round(r + (targetR - r) * blend));
      data[i + 1] = Math.min(255, Math.round(g + (targetG - g) * blend));
      data[i + 2] = Math.min(255, Math.round(b + (targetB - b) * blend));
    }
  }
}

export interface RenderAtlasOptions {
  /** If true, renders full deskewed image (used during interactive Crop mode) */
  showFullUncropped?: boolean;
  /** Maximum target canvas width in pixels to keep rendering fast and crisp */
  maxWidth?: number;
}

export function renderProcessedAtlasToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  transform: ImageTransform,
  options: RenderAtlasOptions = {},
): { width: number; height: number } {
  const { showFullUncropped = false, maxWidth = 1440 } = options;
  const safe = clampTransform(transform);
  const natW = img.naturalWidth || 1920;
  const natH = img.naturalHeight || 2560;

  const rect = showFullUncropped
    ? { sx: 0, sy: 0, sw: natW, sh: natH, aspectRatio: natW / natH }
    : computeCroppedDimensions(natW, natH, safe);

  const scale = Math.min(1, maxWidth / rect.sw);
  const targetW = Math.max(1, Math.round(rect.sw * scale));
  const targetH = Math.max(1, Math.round(rect.sh * scale));

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { width: targetW, height: targetH };

  ctx.save();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, targetW, targetH);

  // Apply brightness & contrast before drawing
  ctx.filter = `brightness(${safe.brightness}%) contrast(${safe.contrast}%)`;

  // Map full rotated image into the cropped output viewport
  // Full image in output pixel coordinates has size (natW * scale, natH * scale)
  const fullW = natW * scale;
  const fullH = natH * scale;
  const offsetX = -rect.sx * scale;
  const offsetY = -rect.sy * scale;

  // Rotate around the center of the full image
  const cx = offsetX + fullW / 2;
  const cy = offsetY + fullH / 2;
  const rad = (safe.rotation * Math.PI) / 180;

  ctx.translate(cx, cy);
  ctx.rotate(rad);
  ctx.drawImage(img, -fullW / 2, -fullH / 2, fullW, fullH);
  ctx.restore();

  if (safe.paperClean > 0) {
    try {
      const imageData = ctx.getImageData(0, 0, targetW, targetH);
      applyPaperCleanPixelFilter(imageData.data, safe.paperClean);
      ctx.putImageData(imageData, 0, 0);
    } catch {
      // Ignore security errors if canvas were ever tainted
    }
  }

  return { width: targetW, height: targetH };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clampNumber(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Samples a 3x3 average hex color from the canvas at normalized coordinates (0..1, 0..1).
 */
export function sampleCanvasHexAtPercent(
  canvas: HTMLCanvasElement,
  xPercent: number,
  yPercent: number,
): string | null {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || canvas.width === 0 || canvas.height === 0) return null;

  const px = Math.floor(clampNumber(xPercent / 100, 0, 0.999) * canvas.width);
  const py = Math.floor(clampNumber(yPercent / 100, 0, 0.999) * canvas.height);

  const startX = Math.max(0, px - 1);
  const startY = Math.max(0, py - 1);
  const w = Math.min(3, canvas.width - startX);
  const h = Math.min(3, canvas.height - startY);

  try {
    const imgData = ctx.getImageData(startX, startY, w, h).data;
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    const count = imgData.length / 4;
    if (count === 0) return null;

    for (let i = 0; i < imgData.length; i += 4) {
      rSum += imgData[i];
      gSum += imgData[i + 1];
      bSum += imgData[i + 2];
    }
    return rgbToHex(rSum / count, gSum / count, bSum / count);
  } catch {
    return null;
  }
}
