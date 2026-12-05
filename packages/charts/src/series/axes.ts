// Grid, price axis (ticks, price line and last value labels), time axis and crosshair of a
// time chart. Times are drawn in UTC.
import { decimalsFor, formatNumber, niceStep } from "../scale";
import type { Timeline } from "./timeline";
import { contrast, lastPoint, type Layout } from "./paint";
import type { AnySeries } from "./series";

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const DAY = 86_400_000;

export interface AxisOptions {
  grid: "solid" | "dotted" | "none";
  timeVisible: boolean;
  secondsVisible: boolean;
  timeLabel: string;
  priceDecimals: number | undefined;
}

/** Price ticks for the current scale and the decimals of their labels. */
export function priceTicks(
  lo: number,
  hi: number,
  plotH: number,
  decimals?: number,
): { ticks: number[]; dec: number } {
  const step = niceStep(hi - lo, Math.max(2, Math.floor(plotH / 50)));
  const ticks: number[] = [];
  for (let p = Math.ceil(lo / step) * step; p <= hi; p += step) ticks.push(p);
  return { ticks, dec: decimals ?? decimalsFor(step) };
}

const STEPS = [
  1, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 14400, 21600, 43200, 86400,
  172800, 604800, 2592000, 7776000, 31536000,
].map((x) => x * 1000);

/**
 * Bar indexes that get a time label: the first bar of each round period (5 min, 1 h, 1 day…),
 * with the period chosen so labels are at least ~90 px apart.
 */
export function timeTicks(L: Layout, tl: Timeline): number[] {
  const want = (90 / L.bw) * tl.step();
  const period = STEPS.find((p) => p >= want) ?? STEPS[STEPS.length - 1]!;
  const out: number[] = [];
  let prev: number | null = null;
  for (let i = Math.max(0, L.first - 1); i <= L.last; i++) {
    const t = tl.times[i];
    if (t === undefined) continue;
    const slot = Math.floor(t / period);
    if (prev !== null && slot !== prev && i >= L.first) out.push(i);
    prev = slot;
  }
  return out;
}

const pad = (n: number) => String(n).padStart(2, "0");

function dayLabel(d: Date): string {
  return d.getUTCMonth() === 0 && d.getUTCDate() === 1
    ? String(d.getUTCFullYear())
    : `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** Label of one time on the axis: the day when it changes, else the clock time. */
export function timeText(t: number, prev: number | null, step: number, o: AxisOptions): string {
  const d = new Date(t);
  const newDay = prev === null || Math.floor(prev / DAY) !== Math.floor(t / DAY);
  if (!o.timeVisible || step >= DAY || (newDay && t % DAY === 0)) return dayLabel(d);
  const clock = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  return o.secondsVisible ? `${clock}:${pad(d.getUTCSeconds())}` : clock;
}

/** Full time for the crosshair label. */
export function fullTime(t: number, o: AxisOptions): string {
  const d = new Date(t);
  const date = `${pad(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  if (!o.timeVisible) return date;
  const s = o.secondsVisible ? `:${pad(d.getUTCSeconds())}` : "";
  return `${date} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}${s}`;
}

export function paintGrid(
  ctx: CanvasRenderingContext2D,
  L: Layout,
  ticks: number[],
  times: number[],
  o: AxisOptions,
): void {
  if (o.grid === "none") return;
  ctx.strokeStyle = L.theme.grid;
  ctx.lineWidth = 1;
  ctx.setLineDash(o.grid === "dotted" ? [1, 3] : []);
  ctx.beginPath();
  for (const p of ticks) {
    const y = Math.round(L.y(p)) + 0.5;
    ctx.moveTo(0, y);
    ctx.lineTo(L.plotW, y);
  }
  for (const i of times) {
    const x = Math.round(L.x(i)) + 0.5;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, L.plotH);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

/** A label on the price axis, with an optional title box just left of it in the plot. */
export interface AxisLabel {
  y: number;
  text: string;
  bg: string;
  title?: string;
}

const LABEL_H = 18;

/**
 * Moves labels apart so none overlap: down first, then back up where the stack would run past
 * `bottom` (sorted by price position).
 */
export function spreadLabels(ys: number[], bottom = Infinity, h = LABEL_H): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  const pos = order.map((o) => o.y);
  for (let k = 1; k < pos.length; k++) pos[k] = Math.max(pos[k]!, pos[k - 1]! + h);
  let ceil = bottom;
  for (let k = pos.length - 1; k >= 0; k--) {
    pos[k] = Math.min(pos[k]!, ceil);
    ceil = pos[k]! - h;
  }
  const out = new Array<number>(ys.length);
  order.forEach((o, k) => (out[o.i] = pos[k]!));
  return out;
}

export function axisLabel(
  ctx: CanvasRenderingContext2D,
  L: Layout,
  y: number,
  text: string,
  bg: string,
  fg = contrast(bg),
): void {
  if (y < -LABEL_H / 2 || y > L.plotH + LABEL_H / 2) return;
  ctx.fillStyle = bg;
  ctx.fillRect(L.plotW, Math.round(y) - 9, L.width - L.plotW, LABEL_H);
  ctx.fillStyle = fg;
  ctx.textBaseline = "middle";
  ctx.fillText(text, L.plotW + 6, Math.round(y));
}

function titleBox(ctx: CanvasRenderingContext2D, L: Layout, y: number, title: string, bg: string) {
  const w = ctx.measureText(title).width + 10;
  ctx.fillStyle = bg;
  ctx.fillRect(L.plotW - w - 2, Math.round(y) - 9, w, LABEL_H);
  ctx.fillStyle = contrast(bg);
  ctx.textBaseline = "middle";
  ctx.fillText(title, L.plotW - w + 3, Math.round(y));
}

/** Price line and last value labels of every visible series. */
export function collectLabels(series: readonly AnySeries[], L: Layout, dec: number): AxisLabel[] {
  const out: AxisLabel[] = [];
  for (const s of series) {
    if (!s.visible) continue;
    const d = s.opts.priceDecimals ?? dec;
    for (const l of s.lines) {
      if (l.opts.axisLabel === false) continue;
      const bg = l.opts.color ?? L.theme.muted;
      out.push({
        y: L.y(l.opts.price),
        text: formatNumber(l.opts.price, d),
        bg,
        title: l.opts.title,
      });
    }
    const last = s.opts.lastValueLabel !== false ? lastPoint(s, L.theme) : null;
    if (last) out.push({ y: L.y(last.value), text: formatNumber(last.value, d), bg: last.color });
  }
  return out.filter((l) => l.y >= -LABEL_H && l.y <= L.plotH + LABEL_H);
}

export function paintPriceAxis(
  ctx: CanvasRenderingContext2D,
  L: Layout,
  series: readonly AnySeries[],
  ticks: number[],
  dec: number,
): void {
  const th = L.theme;
  ctx.fillStyle = th.bg;
  ctx.fillRect(L.plotW, 0, L.width - L.plotW, L.height);
  ctx.strokeStyle = th.grid;
  ctx.beginPath();
  ctx.moveTo(L.plotW + 0.5, 0);
  ctx.lineTo(L.plotW + 0.5, L.plotH);
  ctx.stroke();
  ctx.font = `11px ${th.mono}`;
  ctx.textBaseline = "middle";
  ctx.fillStyle = th.muted;
  for (const p of ticks) ctx.fillText(formatNumber(p, dec), L.plotW + 6, L.y(p));
  const labels = collectLabels(series, L, dec);
  const ys = spreadLabels(
    labels.map((l) => l.y),
    L.plotH - LABEL_H / 2,
  );
  labels.forEach((l, i) => {
    if (l.title) titleBox(ctx, L, ys[i]!, l.title, l.bg);
    axisLabel(ctx, L, ys[i]!, l.text, l.bg);
  });
}

export function paintTimeAxis(
  ctx: CanvasRenderingContext2D,
  L: Layout,
  tl: Timeline,
  ticks: number[],
  o: AxisOptions,
): void {
  const th = L.theme;
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, L.plotH, L.width, L.height - L.plotH);
  ctx.strokeStyle = th.grid;
  ctx.beginPath();
  ctx.moveTo(0, L.plotH + 0.5);
  ctx.lineTo(L.width, L.plotH + 0.5);
  ctx.stroke();
  ctx.font = `11px ${th.font}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillStyle = th.muted;
  const step = tl.step();
  let prev: number | null = ticks[0] !== undefined ? tl.toTime(ticks[0] - 1) : null;
  const cy = L.plotH + (L.height - L.plotH) / 2;
  for (const i of ticks) {
    const t = tl.toTime(i);
    if (t === null) continue;
    const x = L.x(i);
    if (x > 20 && x < L.plotW - 20) ctx.fillText(timeText(t, prev, step, o), x, cy);
    prev = t;
  }
  ctx.textAlign = "left";
  if (o.timeLabel) ctx.fillText(o.timeLabel, L.plotW + 6, cy);
}

export function paintCrosshair(
  ctx: CanvasRenderingContext2D,
  L: Layout,
  tl: Timeline,
  hover: { index: number; y: number },
  price: number,
  dec: number,
  o: AxisOptions,
): void {
  const th = L.theme;
  const x = Math.round(L.x(hover.index)) + 0.5;
  ctx.strokeStyle = th.muted;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, L.plotH);
  if (hover.y >= 0 && hover.y <= L.plotH) {
    ctx.moveTo(0, Math.round(hover.y) + 0.5);
    ctx.lineTo(L.plotW, Math.round(hover.y) + 0.5);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = `11px ${th.mono}`;
  axisLabel(ctx, L, hover.y, formatNumber(price, dec), th.grid, th.text);
  const t = tl.toTime(hover.index);
  if (t === null) return;
  const text = fullTime(t, o);
  const w = ctx.measureText(text).width + 12;
  const left = Math.max(0, Math.min(L.plotW - w, x - w / 2));
  ctx.fillStyle = th.grid;
  ctx.fillRect(left, L.plotH + 1, w, L.height - L.plotH - 1);
  ctx.fillStyle = th.text;
  ctx.textBaseline = "middle";
  ctx.fillText(text, left + 6, L.plotH + (L.height - L.plotH) / 2);
}
