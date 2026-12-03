// Data the chart draws. Times are Unix ms UTC; prices are numbers for drawing only (exact
// decimal values stay the source of truth for anything shown as money).
import type { ThemeOption } from "./theme";

export interface Bar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface LineSeries {
  name: string;
  /** One value per bar; null where the series is `na`. */
  values: (number | null)[];
  /** Overlay on price (true) or in the lower pane (false). */
  overlay: boolean;
  /** The program's `color =` per bar (see `ProgramColor`); null keeps the theme color. */
  colors?: (string | null)[];
}

/**
 * A color the program chose: `#RRGGBB`, `#RRGGBBAA`, a CSS color name, or a theme name
 * (`up`, `down`, `accent`, `neutral`). Program colors are the author's content and are drawn as
 * written; the chart's own chrome keeps the brand tokens.
 */
export type ProgramColor = string;

/** `plotshape`: a mark on each bar where `values[i]` is true. */
export interface ShapeSeries {
  name: string;
  values: boolean[];
  /** `triangle_up`, `triangle_down`, `arrow_up`, `arrow_down`, `circle`, `square`, `diamond`,
   * `cross`, `x_cross`, `label_up`, `label_down`, `flag`. */
  shape: string;
  /** `above_bar`, `below_bar`, `top` or `bottom`. */
  at: string;
  text?: string;
  colors?: (ProgramColor | null)[];
}

/** `fill`: the area between two line series (by name), colored per bar. */
export interface FillSeries {
  name: string;
  a: string;
  b: string;
  colors: (ProgramColor | null)[];
}

export interface TradeMark {
  side: "buy" | "sell";
  entryTime: number;
  entryPrice: number;
  exitTime: number;
  exitPrice: number;
}

export interface ChartData {
  bars: Bar[];
  /** Indicator lines (default none). */
  series?: LineSeries[];
  /** Trade marks (default none). */
  trades?: TradeMark[];
  shapes?: ShapeSeries[];
  fills?: FillSeries[];
  /** Shown top-left, for example "Sample data". */
  label?: string;
}

export interface ChartOptions {
  /** Glot Charts attribution logo, on by default. Turning it off requires the credit and link
   * described in NOTICE and docs/attribution.md. */
  attributionLogo?: boolean;
  /** Where the attribution logo links (default https://tradeglot.com/). */
  attributionHref?: string;
  /** "dark" (default), "light" or your own colors. TradeGlot CSS variables on the page win. */
  theme?: ThemeOption;
  /** Called with the bar index under a click. */
  onBarClick?: (bar: number) => void;
  /** URL of the attribution image (default: the SVG shipped in `assets/`). */
  attributionSrc?: string;
}
