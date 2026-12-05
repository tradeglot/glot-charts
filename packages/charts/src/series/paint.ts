// Drawing of the series, markers and price lines of a time chart, for one frame.
import type { ChartTheme } from "../theme";
import type { AnySeries, CandleSeries, HistogramSeries, LineSeriesApi } from "./series";
import type { Bar, LineStyleName, Marker, TimeValue } from "./types";

/** Geometry of one frame. */
export interface Layout {
  width: number;
  height: number;
  plotW: number;
  plotH: number;
  /** Pixels per bar. */
  bw: number;
  /** First and last whole bar index to draw. */
  first: number;
  last: number;
  x(i: number): number;
  y(price: number): number;
  /** Timeline index of an exact time. */
  at(time: number): number | undefined;
  theme: ChartTheme;
}

export function dash(style: LineStyleName | undefined, w: number): number[] {
  switch (style) {
    case "dotted":
      return [w, w];
    case "dashed":
      return [2 * w, 2 * w];
    case "large-dashed":
      return [6 * w, 6 * w];
    case "sparse-dotted":
      return [w, 4 * w];
    default:
      return [];
  }
}

/** Points of a series whose bar index is inside the drawn range (plus one each side). */
function* visiblePoints<P extends { time: number }>(
  points: readonly P[],
  L: Layout,
): Generator<[P, number]> {
  for (const p of points) {
    const i = L.at(p.time);
    if (i === undefined || i < L.first - 1 || i > L.last + 1) continue;
    yield [p, i];
  }
}

export function paintSeries(ctx: CanvasRenderingContext2D, s: AnySeries, L: Layout): void {
  if (!s.visible) return;
  if (s.kind === "candles") paintCandles(ctx, s, L);
  else if (s.kind === "line") paintLine(ctx, s, L);
  else paintHistogram(ctx, s, L);
}

function paintCandles(ctx: CanvasRenderingContext2D, s: CandleSeries, L: Layout): void {
  const o = s.opts;
  const up = o.upColor ?? L.theme.up;
  const down = o.downColor ?? L.theme.down;
  const bw = Math.max(1, Math.min(L.bw * 0.7, L.bw - 1));
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  for (const [b, i] of visiblePoints<Bar>(s.data(), L)) {
    const rising = b.close >= b.open;
    const cx = Math.round(L.x(i)) + 0.5;
    ctx.strokeStyle = rising ? (o.wickUpColor ?? up) : (o.wickDownColor ?? down);
    ctx.beginPath();
    ctx.moveTo(cx, L.y(b.high));
    ctx.lineTo(cx, L.y(b.low));
    ctx.stroke();
    ctx.fillStyle = rising ? up : down;
    const top = L.y(Math.max(b.open, b.close));
    const h = Math.max(1, L.y(Math.min(b.open, b.close)) - top);
    ctx.fillRect(Math.round(cx - bw / 2), top, Math.max(1, Math.round(bw)), h);
  }
}

function paintLine(ctx: CanvasRenderingContext2D, s: LineSeriesApi, L: Layout): void {
  const w = s.opts.width ?? 1.5;
  ctx.strokeStyle = s.opts.color ?? L.theme.series[0]!;
  ctx.lineWidth = w;
  ctx.setLineDash(dash(s.opts.style, w));
  ctx.beginPath();
  let pen = false;
  let prev = -2;
  for (const [p, i] of visiblePoints<TimeValue>(s.data(), L)) {
    if (!Number.isFinite(p.value)) {
      pen = false;
      continue;
    }
    // A gap in the series' own points (not in the timeline) still connects, as other libraries do.
    if (pen && i > prev) ctx.lineTo(L.x(i), L.y(p.value));
    else ctx.moveTo(L.x(i), L.y(p.value));
    pen = true;
    prev = i;
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
}

function paintHistogram(ctx: CanvasRenderingContext2D, s: HistogramSeries, L: Layout): void {
  const base = L.y(s.opts.base ?? 0);
  const bw = Math.max(1, Math.round(L.bw * 0.8));
  const fallback = s.opts.color ?? L.theme.series[0]!;
  for (const [p, i] of visiblePoints<TimeValue>(s.data(), L)) {
    if (!Number.isFinite(p.value)) continue;
    const y = L.y(p.value);
    ctx.fillStyle = p.color ?? fallback;
    ctx.fillRect(
      Math.round(L.x(i) - bw / 2),
      Math.min(y, base),
      bw,
      Math.max(1, Math.abs(base - y)),
    );
  }
}

/** Price lines of a series, and its last price line when asked for. */
export function paintPriceLines(ctx: CanvasRenderingContext2D, s: AnySeries, L: Layout): void {
  if (!s.visible) return;
  ctx.font = `11px ${L.theme.font}`;
  ctx.textBaseline = "bottom";
  ctx.textAlign = "right";
  for (const l of s.lines) {
    const o = l.opts;
    const y = Math.round(L.y(o.price)) + 0.5;
    if (y < 0 || y > L.plotH) continue;
    const w = o.width ?? 1;
    ctx.strokeStyle = o.color ?? L.theme.muted;
    ctx.lineWidth = w;
    ctx.setLineDash(dash(o.style, w));
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(L.plotW, y);
    ctx.stroke();
    if (o.title && o.axisLabel === false) {
      ctx.setLineDash([]);
      ctx.fillStyle = o.color ?? L.theme.muted;
      ctx.fillText(o.title, L.plotW - 6, y - 2);
    }
  }
  const lastP = lastPoint(s, L.theme);
  if (lastP && s.opts.lastPriceLine === true) {
    const y = Math.round(L.y(lastP.value)) + 0.5;
    ctx.strokeStyle = lastP.color;
    ctx.lineWidth = 1;
    ctx.setLineDash([1, 2]);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(L.plotW, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
  ctx.textAlign = "left";
}

/** Black or white, whichever reads better on `color` (#rgb, #rrggbb or rgb()/rgba()). */
export function contrast(color: string): string {
  let r = 0;
  let g = 0;
  let b = 0;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})/i.exec(color);
  const rgb = /rgba?\(([^)]+)\)/i.exec(color);
  if (hex) {
    const h = hex[1]!.length === 3 ? [...hex[1]!].map((c) => c + c).join("") : hex[1]!;
    [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
  } else if (rgb)
    [r, g, b] = rgb[1]!.split(",").map((v) => parseFloat(v)) as [number, number, number];
  else return "#ffffff";
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#000000" : "#ffffff";
}

/** Last value of a series and the color its label uses. */
export function lastPoint(s: AnySeries, th: ChartTheme): { value: number; color: string } | null {
  const pts = s.data();
  const p = pts[pts.length - 1];
  if (!p) return null;
  if (s.kind === "candles") {
    const b = p as Bar;
    const up = b.close >= b.open;
    return {
      value: b.close,
      color: (up ? s.opts.upColor : s.opts.downColor) ?? (up ? th.up : th.down),
    };
  }
  const v = p as TimeValue;
  const color = v.color ?? s.opts.color ?? th.series[0]!;
  return { value: v.value, color };
}

/** Markers of a series: shapes stacked above or below the bar, with their text. */
export function paintMarkers(ctx: CanvasRenderingContext2D, s: AnySeries, L: Layout): void {
  if (!s.visible || s.markers.length === 0) return;
  const pts = s.data() as readonly (Bar | TimeValue)[];
  const byTime = new Map<number, Bar | TimeValue>(pts.map((p) => [p.time, p]));
  const stack = new Map<string, number>();
  const base = Math.max(7, Math.min(12, L.bw * 0.9));
  ctx.font = `11px ${L.theme.font}`;
  ctx.textAlign = "center";
  for (const m of s.markers) {
    const i = L.at(m.time);
    const p = byTime.get(m.time);
    if (i === undefined || !p || i < L.first || i > L.last) continue;
    const hiLo = "high" in p ? [p.high, p.low] : [p.value, p.value];
    const key = `${m.time}:${m.position}`;
    const off = stack.get(key) ?? 0;
    const size = base * (m.size ?? 1);
    const used = paintMarker(ctx, m, L.x(i), hiLo as [number, number], L, size, off);
    stack.set(key, off + used);
  }
  ctx.textAlign = "left";
}

function paintMarker(
  ctx: CanvasRenderingContext2D,
  m: Marker,
  cx: number,
  [high, low]: [number, number],
  L: Layout,
  size: number,
  off: number,
): number {
  const color = m.color ?? L.theme.accent;
  const above = m.position === "above";
  const anchor = m.position === "inside" ? L.y(high) : above ? L.y(high) - 4 : L.y(low) + 4;
  const dir = above ? -1 : 1;
  const start = anchor + dir * off;
  const cy = m.position === "inside" ? anchor : start + (dir * size) / 2;
  ctx.fillStyle = color;
  if (size >= 3) shape(ctx, m.shape, cx, cy, size);
  let used = size + 2;
  if (m.text) {
    ctx.textBaseline = above ? "bottom" : "top";
    const ty = m.position === "inside" ? cy - size : start + dir * (size + 2);
    ctx.fillText(m.text, cx, ty);
    used += 13;
  }
  return used;
}

function shape(
  ctx: CanvasRenderingContext2D,
  kind: Marker["shape"],
  cx: number,
  cy: number,
  s: number,
): void {
  const h = s / 2;
  ctx.beginPath();
  if (kind === "circle") ctx.arc(cx, cy, h * 0.8, 0, Math.PI * 2);
  else if (kind === "square") ctx.rect(cx - h * 0.8, cy - h * 0.8, h * 1.6, h * 1.6);
  else {
    const d = kind === "arrow_up" ? -1 : 1;
    // Head, then shaft.
    ctx.moveTo(cx, cy + d * h);
    ctx.lineTo(cx - h, cy);
    ctx.lineTo(cx - h * 0.35, cy);
    ctx.lineTo(cx - h * 0.35, cy - d * h);
    ctx.lineTo(cx + h * 0.35, cy - d * h);
    ctx.lineTo(cx + h * 0.35, cy);
    ctx.lineTo(cx + h, cy);
    ctx.closePath();
  }
  ctx.fill();
}
