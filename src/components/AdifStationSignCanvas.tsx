import { useEffect, useRef } from 'react';

export interface AdifStationSignConfig {
  stationName: string;
  subtitleText: string;
  stripeSide: 'left' | 'right' | 'both';
  textAlign: 'center' | 'left';
  panelTheme: 'dark' | 'green';
}

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 156;

const DARK_BG = '#232524';
const ADIF_DARK_GREEN = '#024517';
const ADIF_CLASSIC_GREEN = '#005A2B';
const ADIF_CLASSIC_STRIPE = '#003819';

export function drawAdifStationSignToCanvas(
  canvas: HTMLCanvasElement,
  config: AdifStationSignConfig,
  dpr = 1,
  withFrame = false
) {
  const width = LOGICAL_WIDTH;
  const height = LOGICAL_HEIGHT;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { logicalWidth: width, logicalHeight: height };

  ctx.save();
  ctx.scale(dpr, dpr);

  const isGreenTheme = config.panelTheme === 'green';

  // 1. Main station sign panel background
  ctx.fillStyle = isGreenTheme ? ADIF_CLASSIC_GREEN : DARK_BG;
  ctx.fillRect(0, 0, width, height);

  // Subtle top-to-bottom lighting gradient
  const sheen = ctx.createLinearGradient(0, 0, 0, height);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.035)');
  sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);

  // 2. Vertical dark Adif green stripe(s)
  const stripeW = 64;
  ctx.fillStyle = isGreenTheme ? ADIF_CLASSIC_STRIPE : ADIF_DARK_GREEN;
  if (config.stripeSide === 'left' || config.stripeSide === 'both') {
    ctx.fillRect(0, 0, stripeW, height);
  }
  if (config.stripeSide === 'right' || config.stripeSide === 'both') {
    ctx.fillRect(width - stripeW, 0, stripeW, height);
  }

  if (withFrame) {
    ctx.strokeStyle = '#383B40';
    ctx.lineWidth = 5;
    ctx.strokeRect(2.5, 2.5, width - 5, height - 5);
  }

  // 3. Compute safe text region excluding stripe(s)
  const leftEdge =
    config.stripeSide === 'left' || config.stripeSide === 'both' ? stripeW : 0;
  const rightEdge =
    config.stripeSide === 'right' || config.stripeSide === 'both'
      ? width - stripeW
      : width;

  const padX = 36;
  const availW = Math.max(120, rightEdge - leftEdge - padX * 2);
  const title = config.stationName.trim() || 'València-Estació del Nord';
  const subtitle = config.subtitleText.trim();

  // Fit main station title cleanly
  let titleSize = subtitle ? 52 : 60;
  ctx.font = `600 ${titleSize}px "Plus Jakarta Sans", "Inter", Arial, sans-serif`;
  while (titleSize > 26 && ctx.measureText(title).width > availW) {
    titleSize -= 2;
    ctx.font = `600 ${titleSize}px "Plus Jakarta Sans", "Inter", Arial, sans-serif`;
  }

  ctx.fillStyle = '#F5F6F7';
  ctx.textBaseline = 'middle';
  if (config.textAlign === 'left') {
    ctx.textAlign = 'left';
    const textX = leftEdge + padX;
    if (subtitle) {
      ctx.fillText(title, textX, height * 0.42, availW);
      ctx.font = '500 20px "Plus Jakarta Sans", "Inter", Arial, sans-serif';
      ctx.fillStyle = '#D5D8DC';
      ctx.fillText(subtitle, textX, height * 0.76, availW);
    } else {
      ctx.fillText(title, textX, height * 0.51, availW);
    }
  } else {
    ctx.textAlign = 'center';
    const centerX = leftEdge + (rightEdge - leftEdge) / 2;
    if (subtitle) {
      ctx.fillText(title, centerX, height * 0.42, availW);
      ctx.font = '500 20px "Plus Jakarta Sans", "Inter", Arial, sans-serif';
      ctx.fillStyle = '#D5D8DC';
      ctx.fillText(subtitle, centerX, height * 0.76, availW);
    } else {
      ctx.fillText(title, centerX, height * 0.51, availW);
    }
  }

  ctx.restore();
  return { logicalWidth: width, logicalHeight: height };
}

export async function exportAdifStationSignToPngBlob(
  config: AdifStationSignConfig,
  withFrame = false
): Promise<Blob | null> {
  if (typeof document !== 'undefined' && document.fonts) {
    await Promise.allSettled([
      document.fonts.load('600 60px "Plus Jakarta Sans"'),
      document.fonts.load('500 20px "Plus Jakarta Sans"'),
      document.fonts.ready,
    ]);
  }
  const offscreen = document.createElement('canvas');
  drawAdifStationSignToCanvas(offscreen, config, 2, withFrame);
  return new Promise((resolve) => offscreen.toBlob(resolve, 'image/png'));
}

interface AdifStationSignCanvasProps {
  config: AdifStationSignConfig;
  withFrame?: boolean;
  className?: string;
}

export function AdifStationSignCanvas({
  config,
  withFrame = false,
  className = '',
}: AdifStationSignCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
    drawAdifStationSignToCanvas(canvas, config, dpr, withFrame);
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        if (!canvasRef.current) return;
        drawAdifStationSignToCanvas(canvasRef.current, config, dpr, withFrame);
      });
    }
  }, [config, withFrame]);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-auto w-full select-none ${className}`}
      aria-label={`Cartel de estación Adif: ${config.stationName || 'Estación'}`}
    />
  );
}
