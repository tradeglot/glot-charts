// The chart component: canvas with pan (drag), zoom (wheel), crosshair, click-to-select bar,
// legend, data label and the Glot Charts attribution (on by default).
import { AXIS_W, drawFrame, type Frame } from "./draw";
import { barAt, formatNumber, type Viewport } from "./scale";
import { ATTRIBUTION_HREF, ATTRIBUTION_SRC } from "./attribution";
import { applyThemeVars, injectStyles } from "./styles";
import { readTheme, type ThemeOption } from "./theme";
import type { Bar, ChartData, ChartOptions } from "./types";

const MIN_BAR = 2;
const MAX_BAR = 40;

export class GlotChart {
  readonly el: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private legend: HTMLDivElement;
  private labelEl: HTMLSpanElement;
  private data: ChartData = { bars: [] };
  private view: Viewport = { end: 0, barWidth: 8 };
  private frame: Frame = { width: 0, height: 0, hover: null, marked: null };
  private drag: { x: number; end: number } | null = null;
  private moved = false;
  private raf = 0;
  private resize: ResizeObserver;

  constructor(
    host: HTMLElement,
    private opts: ChartOptions = {},
  ) {
    this.el = document.createElement("div");
    this.el.className = "glot-chart";
    this.el.style.cssText =
      "position:relative;width:100%;height:100%;overflow:hidden;touch-action:none";
    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;cursor:crosshair";
    this.canvas.setAttribute("role", "img");
    this.legend = document.createElement("div");
    this.legend.className = "glot-chart-legend";
    this.labelEl = document.createElement("span");
    this.labelEl.className = "glot-chart-label";
    this.el.append(this.canvas, this.legend, this.labelEl);
    if (opts.attributionLogo !== false) {
      // Attribution (NOTICE): on by default; turning it off requires a credit and link on a
      // public page of the product (docs/attribution.md).
      const link = document.createElement("a");
      link.className = "glot-chart-attribution";
      link.href = opts.attributionHref ?? ATTRIBUTION_HREF;
      link.target = "_blank";
      link.rel = "noopener";
      link.title = "Charts by Glot Charts (TradeGlot)";
      link.style.cssText = "position:absolute;left:8px;bottom:28px;height:18px;opacity:0.7";
      const logo = document.createElement("img");
      logo.src = opts.attributionSrc ?? ATTRIBUTION_SRC;
      logo.alt = "Glot Charts";
      logo.height = 18;
      logo.style.cssText = "height:18px;display:block";
      link.append(logo);
      this.el.append(link);
    }
    injectStyles(host.ownerDocument);
    host.append(this.el);
    this.bind();
    this.resize = new ResizeObserver(() => this.schedule());
    this.resize.observe(this.el);
  }

  setData(data: ChartData, keepView = false): void {
    const wasAtEnd = this.view.end >= this.data.bars.length - 1;
    this.data = data;
    if (!keepView || wasAtEnd) this.view.end = Math.max(0, data.bars.length - 1);
    this.labelEl.textContent = data.label ?? "";
    this.labelEl.hidden = !data.label;
    this.canvas.setAttribute("aria-label", this.ariaLabel());
    this.schedule();
  }

  /**
   * Adds or changes the newest bar, for live data. A bar with the same time as the last bar
   * replaces it; a later bar is appended. Indicator values for the new bar can follow through
   * `setData`. Throws on a bar older than the last one.
   */
  update(bar: Bar): void {
    const bars = this.data.bars;
    const last = bars[bars.length - 1];
    const atEnd = this.view.end >= bars.length - 1;
    if (last && bar.time < last.time) {
      throw new RangeError(`update: bar time ${bar.time} is older than the last bar ${last.time}`);
    }
    if (last && bar.time === last.time) bars[bars.length - 1] = bar;
    else {
      bars.push(bar);
      if (atEnd) this.view.end = bars.length - 1;
    }
    this.canvas.setAttribute("aria-label", this.ariaLabel());
    this.schedule();
  }

  /** Switches between the built-in themes or your own colors. */
  setTheme(theme: ThemeOption): void {
    this.opts = { ...this.opts, theme };
    this.schedule();
  }

  /** The data the chart currently draws. */
  getData(): ChartData {
    return this.data;
  }

  /** Highlights one bar (debugger cursor) and scrolls it into view. */
  mark(bar: number | null): void {
    this.frame.marked = bar;
    if (bar !== null) {
      const visible = (this.frame.width - AXIS_W) / this.view.barWidth;
      if (bar > this.view.end || bar < this.view.end - visible + 1) {
        this.view.end = Math.min(this.data.bars.length - 1, bar + Math.floor(visible / 2));
      }
    }
    this.schedule();
  }

  /** Re-reads the theme colors (after a theme switch). */
  refresh(): void {
    this.schedule();
  }

  dispose(): void {
    this.resize.disconnect();
    cancelAnimationFrame(this.raf);
    this.el.remove();
  }

  private ariaLabel(): string {
    const label = this.data.label;
    return `${this.data.bars.length} bars${label ? `, ${label}` : ""}`;
  }

  private bind(): void {
    const c = this.canvas;
    c.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY > 0 ? 0.85 : 1.15;
        this.view.barWidth = Math.min(MAX_BAR, Math.max(MIN_BAR, this.view.barWidth * factor));
        this.schedule();
      },
      { passive: false },
    );
    c.addEventListener("pointerdown", (e) => {
      this.drag = { x: e.clientX, end: this.view.end };
      this.moved = false;
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      if (this.drag) {
        const dx = e.clientX - this.drag.x;
        if (Math.abs(dx) > 3) this.moved = true;
        const n = this.data.bars.length;
        this.view.end = Math.min(n - 1 + 20, Math.max(0, this.drag.end - dx / this.view.barWidth));
      }
      this.hover(barAt(e.clientX - r.left, r.width - AXIS_W, this.view));
    });
    c.addEventListener("pointerup", (e) => {
      const r = c.getBoundingClientRect();
      if (this.drag && !this.moved) {
        const bar = barAt(e.clientX - r.left, r.width - AXIS_W, this.view);
        if (bar >= 0 && bar < this.data.bars.length) this.opts.onBarClick?.(bar);
      }
      this.drag = null;
    });
    c.addEventListener("pointerleave", () => this.hover(null));
  }

  private hover(bar: number | null): void {
    const valid = bar !== null && bar >= 0 && bar < this.data.bars.length ? bar : null;
    this.frame.hover = valid;
    this.renderLegend(valid ?? this.frame.marked ?? this.data.bars.length - 1);
    this.schedule();
  }

  private renderLegend(i: number): void {
    const b = this.data.bars[i];
    if (!b) {
      this.legend.textContent = "";
      return;
    }
    const f = (v: number) => formatNumber(v, 2);
    const parts = [`O ${f(b.open)}  H ${f(b.high)}  L ${f(b.low)}  C ${f(b.close)}`];
    for (const s of this.data.series ?? []) {
      const v = s.values[i];
      parts.push(`${s.name} ${v === null || v === undefined ? "na" : f(v)}`);
    }
    this.legend.textContent = parts.join("   ");
  }

  private schedule(): void {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => this.draw());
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
    this.frame.width = w;
    this.frame.height = h;
    if (this.frame.hover === null)
      this.renderLegend(this.frame.marked ?? this.data.bars.length - 1);
    const theme = readTheme(this.el, this.opts.theme);
    applyThemeVars(this.el, theme);
    drawFrame(ctx, this.data, this.view, theme, this.frame);
  }
}

/** Creates a chart inside `host` (it fills the host, so give the host a size). */
export function createChart(host: HTMLElement, options: ChartOptions = {}): GlotChart {
  return new GlotChart(host, options);
}
