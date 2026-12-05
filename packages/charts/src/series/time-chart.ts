// The time chart component: several series on one price scale, price lines, markers, host
// overlays, pan and zoom (drag, wheel, pinch), crosshair, legend and the Glot Charts
// attribution (on by default).
import { attributionLink } from "./logo";
import { formatNumber } from "../scale";
import { applyThemeVars, injectStyles } from "../styles";
import { readTheme } from "../theme";
import { makeScale, paintFrame, type FrameState, type Scale, type View } from "./frame";
import { Gestures } from "./gestures";
import {
  CandleSeries,
  HistogramSeries,
  LineSeriesApi,
  type AnySeries,
  type SeriesHost,
} from "./series";
import { Timeline } from "./timeline";
import type {
  Bar,
  CandleOptions,
  ClickInfo,
  HistogramOptions,
  LineOptions,
  Overlay,
  Range,
  TimeChartOptions,
  TimeValue,
} from "./types";

const MIN_BW = 1;
const MAX_BW = 60;

export class TimeChart {
  readonly el: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private legendEl: HTMLDivElement;
  private series: AnySeries[] = [];
  private overlays: Overlay[] = [];
  private timeline = new Timeline();
  private view: View;
  private scale: Scale | null = null;
  private hover: { index: number; y: number } | null = null;
  private clicks = new Set<(c: ClickInfo) => void>();
  private rangeSubs = new Set<(r: Range | null) => void>();
  private lastRange = "";
  private raf = 0;
  private resize: ResizeObserver;
  private host: SeriesHost;
  private gestures: Gestures;

  constructor(
    hostEl: HTMLElement,
    private opts: TimeChartOptions = {},
  ) {
    this.view = { end: 0, bw: opts.barSpacing ?? 8 };
    this.el = document.createElement("div");
    this.el.className = "glot-chart";
    this.el.style.cssText =
      "position:relative;width:100%;height:100%;overflow:hidden;touch-action:none";
    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;cursor:crosshair";
    this.canvas.setAttribute("role", "img");
    this.legendEl = document.createElement("div");
    this.legendEl.className = "glot-chart-legend";
    this.legendEl.hidden = opts.legend === false;
    this.el.append(this.canvas, this.legendEl);
    if (opts.attributionLogo !== false) this.el.append(attributionLink(opts));
    injectStyles(hostEl.ownerDocument);
    hostEl.append(this.el);
    this.host = {
      dataChanged: () => this.dataChanged(),
      redraw: () => this.invalidate(),
      priceToY: (p) => this.priceToY(p),
      yToPrice: (y) => this.yToPrice(y),
    };
    this.gestures = new Gestures(this.canvas, {
      enabled: () => this.opts.interactive !== false,
      pan: (start, dx) => this.panTo(start - dx / this.view.bw),
      viewEnd: () => this.view.end,
      zoom: (factor, x) => this.zoomAt(factor, x),
      hover: (x, y) => this.setHover(x, y),
      click: (x, y) => this.emitClick(x, y),
    });
    this.resize = new ResizeObserver(() => this.invalidate());
    this.resize.observe(this.el);
  }

  addCandles(opts: CandleOptions = {}): CandleSeries {
    return this.add(new CandleSeries(this.host, { lastPriceLine: true, ...opts }));
  }

  addLine(opts: LineOptions = {}): LineSeriesApi {
    return this.add(new LineSeriesApi(this.host, opts));
  }

  addHistogram(opts: HistogramOptions = {}): HistogramSeries {
    return this.add(new HistogramSeries(this.host, opts));
  }

  private add<S extends AnySeries>(s: S): S {
    this.series.push(s);
    this.dataChanged();
    return s;
  }

  removeSeries(s: AnySeries): void {
    this.series = this.series.filter((x) => x !== s);
    this.dataChanged();
  }

  /** Adds a host drawing; returns a function that removes it. */
  addOverlay(o: Overlay): () => void {
    this.overlays.push(o);
    this.invalidate();
    return () => {
      this.overlays = this.overlays.filter((x) => x !== o);
      this.invalidate();
    };
  }

  setOptions(opts: Partial<TimeChartOptions>): void {
    const n = this.timeline.length;
    if (opts.rightOffset !== undefined && opts.rightOffset !== this.opts.rightOffset && n) {
      this.view.end = n - 1 + opts.rightOffset;
    }
    if (opts.barSpacing !== undefined) this.view.bw = clampBw(opts.barSpacing);
    if (opts.legend !== undefined) this.legendEl.hidden = opts.legend === false;
    this.opts = { ...this.opts, ...opts };
    this.invalidate();
  }

  /** Current options, with `barSpacing` and `rightOffset` as the view has them now. */
  options(): TimeChartOptions & { barSpacing: number; rightOffset: number } {
    return { ...this.opts, barSpacing: this.view.bw, rightOffset: this.opts.rightOffset ?? 6 };
  }

  /** Width and height of the plot area (without the axes), in CSS pixels. */
  plotSize(): { width: number; height: number } {
    const w = this.el.clientWidth - (this.opts.priceAxisWidth ?? 72);
    const h = this.el.clientHeight - (this.opts.timeAxisHeight ?? 24);
    return { width: Math.max(0, w), height: Math.max(0, h) };
  }

  // Coordinates -------------------------------------------------------------------------------

  indexToX(i: number): number {
    return this.plotSize().width - (this.view.end - i + 0.5) * this.view.bw;
  }

  xToIndex(x: number): number {
    return this.view.end + 0.5 - (this.plotSize().width - x) / this.view.bw;
  }

  timeToX(t: number): number | null {
    const i = this.timeline.toIndex(t);
    return i === null ? null : this.indexToX(i);
  }

  xToTime(x: number): number | null {
    return this.timeline.toTime(this.xToIndex(x));
  }

  /** Index of an exact time on the shared time axis, or null. */
  timeToIndex(t: number): number | null {
    return this.timeline.exact(t) ?? null;
  }

  priceToY(p: number): number | null {
    const s = this.currentScale();
    if (!s) return null;
    return s.top + ((s.hi - p) / (s.hi - s.lo)) * s.inner;
  }

  yToPrice(y: number): number | null {
    const s = this.currentScale();
    if (!s) return null;
    return s.hi - ((y - s.top) / s.inner) * (s.hi - s.lo);
  }

  // Visible range -----------------------------------------------------------------------------

  getVisibleIndexRange(): Range | null {
    if (!this.timeline.length) return null;
    const w = this.plotSize().width;
    return { from: this.view.end - w / this.view.bw + 1, to: this.view.end };
  }

  setVisibleIndexRange(r: Range): void {
    const w = this.plotSize().width;
    const count = Math.max(1, r.to - r.from + 1);
    if (w > 0) this.view.bw = clampBw(w / count);
    this.view.end = r.to;
    this.invalidate();
  }

  /** First and last visible bar times inside the data, or null without data. */
  getVisibleRange(): Range | null {
    const r = this.getVisibleIndexRange();
    const n = this.timeline.length;
    if (!r || !n) return null;
    const a = Math.min(n - 1, Math.max(0, Math.ceil(r.from)));
    const b = Math.min(n - 1, Math.max(0, Math.floor(r.to)));
    return { from: this.timeline.times[a]!, to: this.timeline.times[b]! };
  }

  setVisibleRange(r: Range): void {
    const a = this.timeline.toIndex(r.from);
    const b = this.timeline.toIndex(r.to);
    if (a === null || b === null) return;
    this.setVisibleIndexRange({ from: a, to: b });
  }

  /** Shows the newest bar with the right offset. */
  scrollToEnd(): void {
    this.view.end = Math.max(0, this.timeline.length - 1) + (this.opts.rightOffset ?? 6);
    this.invalidate();
  }

  /** Fits every bar into the plot. */
  fitContent(): void {
    const n = this.timeline.length;
    if (n) this.setVisibleIndexRange({ from: 0, to: n - 1 });
  }

  /** Calls `cb` when the visible time range changes; returns an unsubscribe function. */
  onVisibleRangeChange(cb: (r: Range | null) => void): () => void {
    this.rangeSubs.add(cb);
    return () => this.rangeSubs.delete(cb);
  }

  /** Calls `cb` on a click (not a drag); returns an unsubscribe function. */
  onClick(cb: (c: ClickInfo) => void): () => void {
    this.clicks.add(cb);
    return () => this.clicks.delete(cb);
  }

  /** Redraws on the next frame (for example after an overlay's data changed). */
  invalidate(): void {
    this.scale = null;
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => this.draw());
  }

  dispose(): void {
    this.resize.disconnect();
    this.gestures.dispose();
    cancelAnimationFrame(this.raf);
    this.el.remove();
  }

  // Internals ---------------------------------------------------------------------------------

  private dataChanged(): void {
    const before = this.timeline.length;
    const atEnd = this.view.end >= before - 1;
    this.timeline.rebuild(this.series.map((s) => s.times()));
    const n = this.timeline.length;
    if (before === 0 && n > 0) this.view.end = n - 1 + (this.opts.rightOffset ?? 6);
    else if (atEnd && n > before) this.view.end += n - before;
    this.canvas.setAttribute("aria-label", `${n} bars`);
    this.invalidate();
  }

  private panTo(end: number): void {
    const n = this.timeline.length;
    const w = this.plotSize().width / this.view.bw;
    this.view.end = Math.min(n - 1 + w * 0.8, Math.max(Math.min(n - 1, 2), end));
    this.invalidate();
  }

  private zoomAt(factor: number, x: number): void {
    const w = this.plotSize().width;
    const anchor = this.xToIndex(Math.min(x, w));
    const bw = clampBw(this.view.bw * factor);
    this.view.end = anchor - 0.5 + (w - Math.min(x, w)) / bw;
    this.view.bw = bw;
    this.invalidate();
  }

  private setHover(x: number | null, y: number): void {
    const n = this.timeline.length;
    if (x === null || !n || x > this.plotSize().width) this.hover = null;
    else this.hover = { index: Math.round(this.xToIndex(x) - 0.5), y };
    this.invalidate();
  }

  private emitClick(x: number, y: number): void {
    const i = Math.round(this.xToIndex(x) - 0.5);
    const inData = i >= 0 && i < this.timeline.length;
    const info: ClickInfo = {
      x,
      y,
      index: inData ? i : null,
      time: inData ? this.timeline.times[i]! : null,
      price: this.yToPrice(y),
    };
    for (const cb of this.clicks) cb(info);
  }

  private state(): FrameState {
    const o = this.opts;
    return {
      width: this.el.clientWidth,
      height: this.el.clientHeight,
      axisW: o.priceAxisWidth ?? 72,
      axisH: o.timeAxisHeight ?? 24,
      view: this.view,
      timeline: this.timeline,
      series: this.series,
      overlays: this.overlays,
      theme: readTheme(this.el, o.theme),
      axis: {
        grid: o.grid ?? "solid",
        timeVisible: o.timeVisible !== false,
        secondsVisible: o.secondsVisible === true,
        timeLabel: o.timeLabel ?? "UTC",
        priceDecimals: o.priceDecimals,
      },
      hover: o.crosshair === false ? null : this.hover,
    };
  }

  private currentScale(): Scale | null {
    if (!this.timeline.length) return null;
    this.scale ??= makeScale(this.state(), null);
    return this.scale;
  }

  private draw(): void {
    const dpr = window.devicePixelRatio || 1;
    const w = this.el.clientWidth;
    const h = this.el.clientHeight;
    if (w === 0 || h === 0) return;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const st = this.state();
    applyThemeVars(this.el, st.theme);
    this.scale = makeScale(st, this.scale);
    paintFrame(ctx, st, this.scale);
    this.renderLegend();
    this.emitRange();
  }

  private renderLegend(): void {
    if (this.legendEl.hidden) return;
    const n = this.timeline.length;
    const i = this.hover && this.hover.index < n ? this.hover.index : n - 1;
    const t = this.timeline.times[i];
    if (t === undefined) {
      this.legendEl.textContent = "";
      return;
    }
    const parts: string[] = [];
    for (const s of this.series) {
      if (!s.visible) continue;
      const p = s.data().find((q) => q.time === t);
      if (!p) continue;
      const d = s.opts.priceDecimals ?? this.opts.priceDecimals ?? 2;
      const f = (v: number) => formatNumber(v, d);
      if (s.kind === "candles") {
        const b = p as Bar;
        parts.push(`O ${f(b.open)}  H ${f(b.high)}  L ${f(b.low)}  C ${f(b.close)}`);
      } else if (s.opts.title) parts.push(`${s.opts.title} ${f((p as TimeValue).value)}`);
    }
    this.legendEl.textContent = parts.join("   ");
  }

  private emitRange(): void {
    const r = this.getVisibleRange();
    const key = r ? `${r.from}:${r.to}` : "";
    if (key === this.lastRange) return;
    this.lastRange = key;
    for (const cb of this.rangeSubs) cb(r);
  }
}

function clampBw(bw: number): number {
  return Math.min(MAX_BW, Math.max(MIN_BW, bw));
}

/** Creates a time chart inside `host` (it fills the host, so give the host a size). */
export function createTimeChart(host: HTMLElement, options: TimeChartOptions = {}): TimeChart {
  return new TimeChart(host, options);
}
