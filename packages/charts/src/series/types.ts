// Types of the series API (`createTimeChart`): several series keyed by time on one price scale,
// price lines, markers and overlays drawn by the host. Times are Unix ms UTC, like the rest of
// the package.
import type { ThemeOption } from "../theme";
import type { Bar } from "../types";

/** How a line is stroked. */
export type LineStyleName = "solid" | "dotted" | "dashed" | "large-dashed" | "sparse-dotted";

/** One value at one time, for line and histogram series. */
export interface TimeValue {
  time: number;
  value: number;
  /** Optional color of this point (histogram bars). */
  color?: string;
}

/**
 * Changes the price range a series asks for. Receives the range the chart worked out from the
 * visible data (or null when nothing is visible) and returns the range to use, or null to take
 * no part in the scale.
 */
export type AutoscaleFn = (base: [number, number] | null) => [number, number] | null;

export interface SeriesOptions {
  /** Shown in the legend and next to the last value label. */
  title?: string;
  /** Hidden series draw nothing and take no part in the scale (default true). */
  visible?: boolean;
  /** Decimals of the labels this series puts on the price axis (default: from the axis step). */
  priceDecimals?: number;
  /** See `AutoscaleFn`. */
  autoscale?: AutoscaleFn;
  /** Label with the last value on the price axis (default true). */
  lastValueLabel?: boolean;
  /** Dashed line across the chart at the last value (default true for candles, false otherwise). */
  lastPriceLine?: boolean;
}

export interface CandleOptions extends SeriesOptions {
  /** Body and wick colors (default the theme's up and down). */
  upColor?: string;
  downColor?: string;
  wickUpColor?: string;
  wickDownColor?: string;
}

export interface LineOptions extends SeriesOptions {
  color?: string;
  /** Line width in CSS pixels (default 1.5). */
  width?: number;
  style?: LineStyleName;
}

export interface HistogramOptions extends SeriesOptions {
  /** Color of bars that carry no color of their own. */
  color?: string;
  /** Value the bars start from (default 0). */
  base?: number;
}

export interface PriceLineOptions {
  price: number;
  color?: string;
  /** Width in CSS pixels (default 1). */
  width?: number;
  style?: LineStyleName;
  /** Label with the price on the axis (default true). */
  axisLabel?: boolean;
  /** Text drawn at the right end of the line. */
  title?: string;
}

/** A mark tied to one time of a series. */
export interface Marker {
  time: number;
  /** Above the bar's high, below its low, or at the series value. */
  position: "above" | "below" | "inside";
  shape: "arrow_up" | "arrow_down" | "circle" | "square";
  color?: string;
  text?: string;
  /** Size multiplier (default 1). Small sizes leave mostly the text. */
  size?: number;
}

/** Something the host draws on the price pane, in CSS pixels of the plot area. */
export interface Overlay {
  /** Below the series ("bottom") or above them ("top", default). */
  zOrder?: "bottom" | "top";
  draw(ctx: CanvasRenderingContext2D, size: { width: number; height: number }): void;
}

/** A visible range: by time (Unix ms) or by logical bar index. */
export interface Range {
  from: number;
  to: number;
}

/** What a click hit. `time` and `index` are null outside the data. */
export interface ClickInfo {
  x: number;
  y: number;
  time: number | null;
  index: number | null;
  price: number | null;
}

export interface TimeChartOptions {
  /** "dark" (default), "light" or your own colors. */
  theme?: ThemeOption;
  /** Glot Charts attribution logo, on by default (see NOTICE and docs/attribution.md). */
  attributionLogo?: boolean;
  attributionHref?: string;
  attributionSrc?: string;
  /** Pan with drag, zoom with wheel or pinch (default true). */
  interactive?: boolean;
  /** Crosshair with price and time labels (default true). */
  crosshair?: boolean;
  /** Grid lines (default "solid"). */
  grid?: "solid" | "dotted" | "none";
  /** Empty bars kept right of the newest bar (default 6). */
  rightOffset?: number;
  /** Pixels per bar (default 8). */
  barSpacing?: number;
  /** Show hours and minutes on the time axis (default true). */
  timeVisible?: boolean;
  /** Show seconds on the time axis (default false). */
  secondsVisible?: boolean;
  /** Time zone name shown at the end of the time axis (default "UTC"; "" hides it). Times are
   * always drawn as given, read as UTC. */
  timeLabel?: string;
  /** Width of the price axis in CSS pixels (default 72). */
  priceAxisWidth?: number;
  /** Height of the time axis in CSS pixels (default 24). */
  timeAxisHeight?: number;
  /** OHLC and titled series values in the top-left corner (default true). */
  legend?: boolean;
  /** Decimals of the price axis (default: from the axis step). */
  priceDecimals?: number;
}

export type { Bar };
