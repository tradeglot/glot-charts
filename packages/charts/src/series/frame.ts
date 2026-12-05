// One frame of a time chart: layout (visible bars, price scale) and drawing order.
import type { ChartTheme } from "../theme";
import {
  paintCrosshair,
  paintGrid,
  paintPriceAxis,
  paintTimeAxis,
  priceTicks,
  timeTicks,
  type AxisOptions,
} from "./axes";
import { paintMarkers, paintPriceLines, paintSeries, type Layout } from "./paint";
import type { AnySeries } from "./series";
import type { Timeline } from "./timeline";
import type { Overlay } from "./types";

export interface View {
  /** Logical index at the right edge of the plot (the center of the last slot). */
  end: number;
  /** Pixels per bar. */
  bw: number;
}

export interface Scale {
  lo: number;
  hi: number;
  top: number;
  inner: number;
}

export interface FrameState {
  width: number;
  height: number;
  axisW: number;
  axisH: number;
  view: View;
  timeline: Timeline;
  series: readonly AnySeries[];
  overlays: readonly Overlay[];
  theme: ChartTheme;
  axis: AxisOptions;
  hover: { index: number; y: number } | null;
}

/** Price range the visible series ask for, after each series' autoscale hook. */
export function priceRange(
  series: readonly AnySeries[],
  tl: Timeline,
  first: number,
  last: number,
): [number, number] | null {
  let lo = Infinity;
  let hi = -Infinity;
  for (const s of series) {
    if (!s.visible) continue;
    let slo = Infinity;
    let shi = -Infinity;
    for (const p of s.data() as readonly { time: number }[]) {
      const i = tl.exact(p.time);
      if (i === undefined || i < first || i > last) continue;
      const [a, b] = (s.span as (q: { time: number }) => [number, number])(p);
      if (Number.isFinite(a) && a < slo) slo = a;
      if (Number.isFinite(b) && b > shi) shi = b;
    }
    const base: [number, number] | null = slo <= shi ? [slo, shi] : null;
    const r = s.opts.autoscale ? s.opts.autoscale(base) : base;
    if (!r) continue;
    lo = Math.min(lo, r[0]);
    hi = Math.max(hi, r[1]);
  }
  if (lo === Infinity) return null;
  if (lo === hi) return [lo - 1, hi + 1];
  return [lo, hi];
}

export function makeLayout(st: FrameState, scale: Scale): Layout {
  const plotW = Math.max(0, st.width - st.axisW);
  const plotH = Math.max(0, st.height - st.axisH);
  const { end, bw } = st.view;
  const n = st.timeline.length;
  const first = Math.max(0, Math.floor(end - plotW / bw));
  const last = Math.min(n - 1, Math.ceil(end));
  return {
    width: st.width,
    height: st.height,
    plotW,
    plotH,
    bw,
    first,
    last,
    x: (i) => plotW - (end - i + 0.5) * bw,
    y: (p) => scale.top + ((scale.hi - p) / (scale.hi - scale.lo)) * scale.inner,
    at: (t) => st.timeline.exact(t),
    theme: st.theme,
  };
}

/** Works out the scale for the current view. */
export function makeScale(st: FrameState, prev: Scale | null): Scale {
  const plotW = Math.max(0, st.width - st.axisW);
  const plotH = Math.max(0, st.height - st.axisH);
  const first = Math.max(0, Math.floor(st.view.end - plotW / st.view.bw));
  const last = Math.min(st.timeline.length - 1, Math.ceil(st.view.end));
  const r = priceRange(st.series, st.timeline, first, last);
  const [lo, hi] = r ?? (prev ? [prev.lo, prev.hi] : [0, 1]);
  // Room above and below the data, as a share of the plot height.
  const top = plotH * 0.2;
  return { lo, hi, top, inner: Math.max(1, plotH - top - plotH * 0.1) };
}

export function paintFrame(ctx: CanvasRenderingContext2D, st: FrameState, scale: Scale): Layout {
  const L = makeLayout(st, scale);
  ctx.clearRect(0, 0, st.width, st.height);
  ctx.fillStyle = st.theme.bg;
  ctx.fillRect(0, 0, st.width, st.height);
  const decimals = st.axis.priceDecimals ?? st.series.find((s) => s.visible)?.opts.priceDecimals;
  const { ticks, dec } = priceTicks(scale.lo, scale.hi, L.plotH, decimals);
  const times = timeTicks(L, st.timeline);
  paintGrid(ctx, L, ticks, times, st.axis);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, L.plotW, L.plotH);
  ctx.clip();
  const size = { width: L.plotW, height: L.plotH };
  const run = (o: Overlay) => {
    ctx.save();
    o.draw(ctx, size);
    ctx.restore();
  };
  for (const o of st.overlays) if (o.zOrder === "bottom") run(o);
  const order = ["histogram", "candles", "line"] as const;
  for (const k of order) for (const s of st.series) if (s.kind === k) paintSeries(ctx, s, L);
  for (const s of st.series) paintMarkers(ctx, s, L);
  for (const s of st.series) paintPriceLines(ctx, s, L);
  for (const o of st.overlays) if (o.zOrder !== "bottom") run(o);
  ctx.restore();

  paintPriceAxis(ctx, L, st.series, ticks, dec);
  paintTimeAxis(ctx, L, st.timeline, times, st.axis);
  if (st.hover) {
    const price = scale.hi - ((st.hover.y - scale.top) / scale.inner) * (scale.hi - scale.lo);
    paintCrosshair(ctx, L, st.timeline, st.hover, price, dec, st.axis);
  }
  return L;
}
