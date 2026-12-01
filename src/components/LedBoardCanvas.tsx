import { useEffect, useRef } from 'react';
import { MATRIX_ROWS } from '../utils/ledFont';

export interface LedColorTheme {
  id: 'amber' | 'red' | 'green' | 'warm-white';
  label: string;
  litCore: string;
  litEdge: string;
  glow: string;
  unlitCore: string;
  unlitEdge: string;
  swatch: string;
}

export const LED_COLOR_THEMES: Record<LedColorTheme['id'], LedColorTheme> = {
  amber: {
    id: 'amber',
    label: 'Ámbar metro',
    litCore: '#FFD452',
    litEdge: '#F1B31E',
    glow: 'rgba(241, 179, 30, 0.38)',
    unlitCore: '#351E10',
    unlitEdge: '#221208',
    swatch: '#F1B31E',
  },
  red: {
    id: 'red',
    label: 'Rojo señal',
    litCore: '#FF6B6B',
    litEdge: '#EF2D2D',
    glow: 'rgba(239, 45, 45, 0.38)',
    unlitCore: '#331212',
    unlitEdge: '#1E0909',
    swatch: '#EF2D2D',
  },
  green: {
    id: 'green',
    label: 'Verde andén',
    litCore: '#6EE79A',
    litEdge: '#22C55E',
    glow: 'rgba(34, 197, 94, 0.35)',
    unlitCore: '#102C1A',
    unlitEdge: '#081B0F',
    swatch: '#22C55E',
  },
  'warm-white': {
    id: 'warm-white',
    label: 'Blanco cálido',
    litCore: '#FFFBEB',
    litEdge: '#FDE68A',
    glow: 'rgba(253, 230, 138, 0.32)',
    unlitCore: '#2A271E',
    unlitEdge: '#1A1812',
    swatch: '#FDE68A',
  },
};

export interface RenderMatrixOptions {
  grid: boolean[][];
  theme: LedColorTheme;
  pitch?: number;
  withBottomLip?: boolean;
  forceEvenDimensions?: boolean;
}

/**
 * Draws the LED dot-matrix onto any 2D canvas context at exact metro proportions.
 */
export function drawMatrixToCanvas(
  canvas: HTMLCanvasElement,
  {
    grid,
    theme,
    pitch = 12,
    withBottomLip = true,
    forceEvenDimensions = false,
  }: RenderMatrixOptions,
  dpr = 1
) {
  const cols = grid[0]?.length ?? 97;
  const rows = grid.length || MATRIX_ROWS;

  const padX = Math.round(pitch * 0.45);
  const padTop = Math.round(pitch * 0.45);
  const padBottom = withBottomLip ? Math.round(pitch * 1.6) : Math.round(pitch * 0.45);

  let logicalWidth = cols * pitch + padX * 2;
  let logicalHeight = rows * pitch + padTop + padBottom;

  if (forceEvenDimensions) {
    logicalWidth = Math.ceil(logicalWidth / 2) * 2;
    logicalHeight = Math.ceil(logicalHeight / 2) * 2;
  }

  const targetW = Math.round(logicalWidth * dpr);
  const targetH = Math.round(logicalHeight * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth, logicalHeight };

  ctx.save();
  ctx.scale(dpr, dpr);

  // Pure matte black panel backing
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  const dotRadius = pitch * 0.385;

  // Pass 1: Unlit LED diodes (every position in the matrix)
  for (let r = 0; r < rows; r++) {
    const cy = padTop + r * pitch + pitch * 0.5;
    for (let c = 0; c < cols; c++) {
      if (grid[r]?.[c]) continue;
      const cx = padX + c * pitch + pitch * 0.5;

      const grad = ctx.createRadialGradient(
        cx - dotRadius * 0.15,
        cy - dotRadius * 0.15,
        dotRadius * 0.1,
        cx,
        cy,
        dotRadius
      );
      grad.addColorStop(0, theme.unlitCore);
      grad.addColorStop(1, theme.unlitEdge);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Pass 2: Soft phosphor glow behind lit LEDs
  ctx.save();
  ctx.fillStyle = theme.glow;
  ctx.shadowColor = theme.litEdge;
  ctx.shadowBlur = pitch * 0.75;
  for (let r = 0; r < rows; r++) {
    const cy = padTop + r * pitch + pitch * 0.5;
    for (let c = 0; c < cols; c++) {
      if (!grid[r]?.[c]) continue;
      const cx = padX + c * pitch + pitch * 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, dotRadius * 0.96, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Pass 3: Crisp lit LED diodes
  for (let r = 0; r < rows; r++) {
    const cy = padTop + r * pitch + pitch * 0.5;
    for (let c = 0; c < cols; c++) {
      if (!grid[r]?.[c]) continue;
      const cx = padX + c * pitch + pitch * 0.5;

      const grad = ctx.createRadialGradient(
        cx - dotRadius * 0.15,
        cy - dotRadius * 0.15,
        dotRadius * 0.1,
        cx,
        cy,
        dotRadius
      );
      grad.addColorStop(0, theme.litCore);
      grad.addColorStop(0.7, theme.litEdge);
      grad.addColorStop(1, theme.litEdge);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
  return { logicalWidth, logicalHeight };
}

export async function exportMatrixToPngBlob(
  grid: boolean[][],
  theme: LedColorTheme,
  withBottomLip = true
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  drawMatrixToCanvas(offscreen, {
    grid,
    theme,
    pitch: 18,
    withBottomLip,
  }, 1);

  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
}

interface LedBoardCanvasProps {
  grid: boolean[][];
  theme: LedColorTheme;
  withBottomLip?: boolean;
  withHousing?: boolean;
  className?: string;
}

export function LedBoardCanvas({
  grid,
  theme,
  withBottomLip = true,
  withHousing = false,
  className = '',
}: LedBoardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawMatrixToCanvas(canvas, { grid, theme, pitch: 12, withBottomLip }, dpr);
  }, [grid, theme, withBottomLip]);

  if (withHousing) {
    return (
      <div
        className={`relative rounded-md bg-neutral-900 p-2.5 sm:p-3.5 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] ring-1 ring-neutral-700/80 ${className}`}
      >
        <div className="overflow-hidden rounded-[2px] bg-black ring-1 ring-neutral-800">
          <canvas
            ref={canvasRef}
            className="block w-full h-auto"
            aria-label="Indicador LED de metro"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-black overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className="block w-full h-auto"
        aria-label="Indicador LED de metro"
      />
    </div>
  );
}
