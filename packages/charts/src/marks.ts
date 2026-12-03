// Program drawing on the price pane: per-bar line colors, `fill` areas and `plotshape` marks
// (Glot draw.md §11). Pure functions of data, scales and theme.
import type { ChartTheme } from "./theme";
import type { FillSeries, LineSeries, ShapeSeries } from "./types";

type Scale = (v: number) => number;

/** A program color as a canvas color; theme names map to the brand tokens. */
export function resolveColor(c: string | null | undefined, th: ChartTheme): string | null {
  if (!c) return null;
  switch (c) {
    case "up":
      return th.up;
    case "down":
      return th.down;
    case "accent":
      return th.accent;
    case "neutral":
      return th.muted;
    default:
      return c;
  }
}

/** A line whose segment into bar i takes bar i's color (Pine and Glot behavior). */
export function coloredLine(
  ctx: CanvasRenderingContext2D,
  s: LineSeries,
  fallback: string,
  th: ChartTheme,
  a: number,
  b: number,
  x: Scale,
  y: Scale,
): void {
  ctx.lineWidth = 1.5;
  for (let i = Math.max(a, 1); i <= b; i++) {
    const p = s.values[i - 1];
    const q = s.values[i];
    if (p === null || p === undefined || q === null || q === undefined) continue;
    ctx.strokeStyle = resolveColor(s.colors?.[i], th) ?? fallback;
    ctx.beginPath();
    ctx.moveTo(x(i - 1), y(p));
    ctx.lineTo(x(i), y(q));
    ctx.stroke();
  }
  ctx.lineWidth = 1;
}

/** Fills between two lines, one quad per bar step, colored by the later bar. */
export function drawFill(
  ctx: CanvasRenderingContext2D,
  f: FillSeries,
  lines: LineSeries[],
  th: ChartTheme,
  a: number,
  b: number,
  x: Scale,
  y: Scale,
): void {
  const la = lines.find((l) => l.name === f.a)?.values;
  const lb = lines.find((l) => l.name === f.b)?.values;
  if (!la || !lb) return;
  for (let i = Math.max(a, 1); i <= b; i++) {
    const v = [la[i - 1], la[i], lb[i], lb[i - 1]];
    const color = resolveColor(f.colors[i], th);
    if (!color || v.some((n) => n === null || n === undefined)) continue;
    const [a0, a1, b1, b0] = v as number[];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x(i - 1), y(a0!));
    ctx.lineTo(x(i), y(a1!));
    ctx.lineTo(x(i), y(b1!));
    ctx.lineTo(x(i - 1), y(b0!));
    ctx.closePath();
    ctx.fill();
  }
}

/** Marks of one `plotshape` on bars where it is true. */
export function drawShapes(
  ctx: CanvasRenderingContext2D,
  s: ShapeSeries,
  bars: { high: number; low: number }[],
  th: ChartTheme,
  a: number,
  b: number,
  x: Scale,
  y: Scale,
  paneH: number,
): void {
  const r = 6;
  for (let i = a; i <= b; i++) {
    if (!s.values[i]) continue;
    const bar = bars[i]!;
    const cx = x(i);
    const cy =
      s.at === "below_bar"
        ? y(bar.low) + 2 * r + 2
        : s.at === "top"
          ? 2 * r
          : s.at === "bottom"
            ? paneH - 2 * r
            : y(bar.high) - 2 * r - 2;
    const color = resolveColor(s.colors?.[i], th) ?? th.accent;
    ctx.fillStyle = ctx.strokeStyle = color;
    shape(ctx, s.shape, cx, cy, r);
    if (s.text) {
      ctx.font = `11px ${th.font}`;
      ctx.textAlign = "center";
      const below = s.at === "below_bar" || s.at === "bottom";
      ctx.fillText(s.text, cx, below ? cy + 2 * r + 4 : cy - 2 * r - 4);
      ctx.textAlign = "start";
    }
  }
}

function shape(ctx: CanvasRenderingContext2D, kind: string, cx: number, cy: number, r: number) {
  ctx.beginPath();
  switch (kind) {
    case "triangle_up":
    case "arrow_up":
    case "label_up":
      poly(ctx, [cx, cy - r, cx + r, cy + r, cx - r, cy + r]);
      break;
    case "triangle_down":
    case "arrow_down":
    case "label_down":
      poly(ctx, [cx, cy + r, cx + r, cy - r, cx - r, cy - r]);
      break;
    case "square":
      ctx.rect(cx - r * 0.8, cy - r * 0.8, r * 1.6, r * 1.6);
      break;
    case "diamond":
      poly(ctx, [cx, cy - r, cx + r, cy, cx, cy + r, cx - r, cy]);
      break;
    case "cross":
    case "x_cross": {
      const d = kind === "cross" ? 0 : Math.PI / 4;
      ctx.lineWidth = 2;
      for (const t of [d, d + Math.PI / 2]) {
        ctx.moveTo(cx - r * Math.cos(t), cy - r * Math.sin(t));
        ctx.lineTo(cx + r * Math.cos(t), cy + r * Math.sin(t));
      }
      ctx.stroke();
      ctx.lineWidth = 1;
      return;
    }
    case "flag":
      poly(ctx, [cx - r * 0.6, cy - r, cx + r, cy - r * 0.4, cx - r * 0.6, cy + r * 0.2]);
      break;
    default:
      ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
  }
  ctx.fill();
}

function poly(ctx: CanvasRenderingContext2D, pts: number[]) {
  ctx.moveTo(pts[0]!, pts[1]!);
  for (let k = 2; k < pts.length; k += 2) ctx.lineTo(pts[k]!, pts[k + 1]!);
  ctx.closePath();
}
