// Canvas 2D drawing of one frame. Pure function of data, viewport and theme.
import {
  decimalsFor,
  extent,
  formatNumber,
  niceStep,
  visibleRange,
  xOf,
  type Viewport,
} from "./scale";
import { coloredLine, drawFill, drawShapes } from "./marks";
import type { ChartTheme } from "./theme";
import type { ChartData } from "./types";

export const AXIS_W = 72;
export const AXIS_H = 24;

export interface Frame {
  width: number;
  height: number;
  /** Bar under the pointer, for the crosshair and legend. */
  hover: number | null;
  /** Bar highlighted by the debugger (part 4) or a click. */
  marked: number | null;
}

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  d: ChartData,
  v: Viewport,
  th: ChartTheme,
  f: Frame,
): void {
  const plotW = f.width - AXIS_W;
  const series = d.series ?? [];
  const lower = series.filter((s) => !s.overlay);
  const mainH = (f.height - AXIS_H) * (lower.length ? 0.72 : 1);
  const lowerTop = mainH;
  const lowerH = f.height - AXIS_H - mainH;
  ctx.clearRect(0, 0, f.width, f.height);
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, f.width, f.height);
  if (d.bars.length === 0) return;

  const [a, b] = visibleRange(d.bars.length, plotW, v);
  const vis = d.bars.slice(a, b + 1);
  const overlays = series.filter((s) => s.overlay);
  const [lo, hi] = extent([
    ...vis.flatMap((x) => [x.low, x.high]),
    ...overlays.flatMap((s) => s.values.slice(a, b + 1)),
  ]);
  const y = (p: number) => ((hi - p) / (hi - lo)) * (mainH - 8) + 4;
  const x = (i: number) => xOf(i, plotW, v);

  // Price grid and scale.
  const step = niceStep(hi - lo, Math.max(2, Math.floor(mainH / 60)));
  const dec = decimalsFor(step);
  ctx.font = `12px ${th.mono}`;
  ctx.textBaseline = "middle";
  for (let p = Math.ceil(lo / step) * step; p <= hi; p += step) {
    line(ctx, th.grid, 0, y(p), plotW, y(p));
    ctx.fillStyle = th.muted;
    ctx.fillText(formatNumber(p, dec), plotW + 6, y(p));
  }

  // Marked bar (debugger cursor).
  if (f.marked !== null && f.marked >= a && f.marked <= b) {
    ctx.fillStyle = th.grid;
    ctx.fillRect(x(f.marked) - v.barWidth / 2, 0, v.barWidth, f.height - AXIS_H);
  }

  // Candles: blue up, orange down (TradeGlot convention).
  const bw = Math.max(1, v.barWidth * 0.7);
  for (let i = a; i <= b; i++) {
    const bar = d.bars[i]!;
    const up = bar.close >= bar.open;
    ctx.strokeStyle = ctx.fillStyle = up ? th.up : th.down;
    const cx = Math.round(x(i)) + 0.5;
    line(ctx, ctx.strokeStyle, cx, y(bar.high), cx, y(bar.low));
    const top = y(Math.max(bar.open, bar.close));
    ctx.fillRect(cx - bw / 2, top, bw, Math.max(1, y(Math.min(bar.open, bar.close)) - top));
  }

  for (const fl of d.fills ?? []) drawFill(ctx, fl, series, th, a, b, x, y);
  overlays.forEach((s, k) => {
    const color = th.series[k % th.series.length]!;
    if (s.colors?.some((c) => c)) coloredLine(ctx, s, color, th, a, b, x, y);
    else polyline(ctx, color, s.values, a, b, x, y, k >= th.series.length);
  });
  for (const sh of d.shapes ?? []) drawShapes(ctx, sh, d.bars, th, a, b, x, y, mainH);

  // Trade markers: ▲ entry below the bar for buys, ▼ above for sells; exit as a ring.
  const index = (t: number) => bisect(d.bars, t);
  for (const t of d.trades ?? []) {
    const ie = index(t.entryTime);
    const ix = index(t.exitTime);
    const color = t.side === "buy" ? th.up : th.down;
    if (ie >= a && ie <= b) triangle(ctx, color, x(ie), y(t.entryPrice), t.side === "buy");
    if (ix >= a && ix <= b) ring(ctx, color, x(ix), y(t.exitPrice));
  }

  // Lower pane: non-overlay series with their own scale.
  if (lower.length) {
    line(ctx, th.grid, 0, lowerTop, f.width, lowerTop);
    const [llo, lhi] = extent(lower.flatMap((s) => s.values.slice(a, b + 1)));
    const ly = (p: number) => lowerTop + 4 + ((lhi - p) / (lhi - llo)) * (lowerH - 8);
    lower.forEach((s, k) => {
      const color = th.series[k % th.series.length]!;
      if (s.colors?.some((c) => c)) coloredLine(ctx, s, color, th, a, b, x, ly);
      else polyline(ctx, color, s.values, a, b, x, ly, false);
    });
    const ld = decimalsFor(niceStep(lhi - llo, 2));
    ctx.fillStyle = th.muted;
    ctx.fillText(formatNumber(lhi, ld), plotW + 6, lowerTop + 10);
    ctx.fillText(formatNumber(llo, ld), plotW + 6, lowerTop + lowerH - 10);
  }

  drawTimeAxis(ctx, d, v, th, f, a, b);
  drawCrosshair(ctx, d, th, f, x, y, mainH, dec);
}

function drawTimeAxis(
  ctx: CanvasRenderingContext2D,
  d: ChartData,
  v: Viewport,
  th: ChartTheme,
  f: Frame,
  a: number,
  b: number,
): void {
  const plotW = f.width - AXIS_W;
  const top = f.height - AXIS_H;
  line(ctx, th.grid, 0, top, f.width, top);
  ctx.fillStyle = th.muted;
  ctx.font = `12px ${th.font}`;
  const every = Math.max(1, Math.ceil(110 / v.barWidth));
  for (let i = a - (a % every); i <= b; i += every) {
    if (i < a) continue;
    const t = new Date(d.bars[i]!.time).toISOString();
    ctx.fillText(`${t.slice(5, 10)} ${t.slice(11, 16)}`, xOf(i, plotW, v) - 30, top + 12);
  }
  // Time zone label on the time axis (brand component spec "Charts").
  ctx.fillText("UTC", plotW + 6, top + 12);
}

function drawCrosshair(
  ctx: CanvasRenderingContext2D,
  d: ChartData,
  th: ChartTheme,
  f: Frame,
  x: (i: number) => number,
  y: (p: number) => number,
  mainH: number,
  dec: number,
): void {
  if (f.hover === null || !d.bars[f.hover]) return;
  const bar = d.bars[f.hover]!;
  ctx.setLineDash([4, 4]);
  line(
    ctx,
    th.muted,
    Math.round(x(f.hover)) + 0.5,
    0,
    Math.round(x(f.hover)) + 0.5,
    f.height - AXIS_H,
  );
  ctx.setLineDash([]);
  const yc = y(bar.close);
  if (yc >= 0 && yc <= mainH) {
    ctx.fillStyle = th.grid;
    ctx.fillRect(f.width - AXIS_W, yc - 9, AXIS_W, 18);
    ctx.fillStyle = th.text;
    ctx.font = `12px ${th.mono}`;
    ctx.fillText(formatNumber(bar.close, dec + 1), f.width - AXIS_W + 6, yc);
  }
}

function polyline(
  ctx: CanvasRenderingContext2D,
  color: string,
  vals: (number | null)[],
  a: number,
  b: number,
  x: (i: number) => number,
  y: (p: number) => number,
  dashed: boolean,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.setLineDash(dashed ? [6, 3] : []);
  ctx.beginPath();
  let pen = false;
  for (let i = a; i <= b; i++) {
    const val = vals[i];
    if (val === null || val === undefined || !Number.isFinite(val)) {
      pen = false;
      continue;
    }
    if (pen) ctx.lineTo(x(i), y(val));
    else ctx.moveTo(x(i), y(val));
    pen = true;
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
}

function line(
  ctx: CanvasRenderingContext2D,
  color: string,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function triangle(
  ctx: CanvasRenderingContext2D,
  color: string,
  cx: number,
  cy: number,
  up: boolean,
): void {
  const s = 6;
  const yy = up ? cy + 10 : cy - 10;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, up ? yy - s : yy + s);
  ctx.lineTo(cx - s, up ? yy + s : yy - s);
  ctx.lineTo(cx + s, up ? yy + s : yy - s);
  ctx.fill();
}

function ring(ctx: CanvasRenderingContext2D, color: string, cx: number, cy: number): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1;
}

/** Index of the bar with time <= t (bars sorted by time). */
export function bisect(bars: { time: number }[], t: number): number {
  let lo = 0;
  let hi = bars.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (bars[mid]!.time <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
