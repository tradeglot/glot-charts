// Chart colors. A host page can set the TradeGlot CSS variables (--tg-*) and the chart follows
// them; otherwise the built-in dark or light theme applies. Integrators may pass their own
// colors through `ChartOptions.theme`.

export interface ChartTheme {
  bg: string;
  text: string;
  muted: string;
  grid: string;
  up: string;
  down: string;
  accent: string;
  font: string;
  mono: string;
  series: string[];
}

const FONT_UI = '"Be Vietnam Pro", "Inter", sans-serif';
const FONT_MONO = '"JetBrains Mono", Menlo, monospace';

/** Built-in themes. Up is blue and down is orange; gold and teal are never used (they mark
 * real money and paper trading in TradeGlot products). */
export const THEMES: Record<"dark" | "light", ChartTheme> = {
  dark: {
    bg: "#0E0F1A",
    text: "#ECEEF8",
    muted: "#A3A8C3",
    grid: "#2A2E48",
    up: "#3D8BFF",
    down: "#FF7A3D",
    accent: "#A99FFF",
    font: FONT_UI,
    mono: FONT_MONO,
    series: ["#A99FFF", "#ECEEF8", "#A3A8C3"],
  },
  light: {
    bg: "#F6F6FB",
    text: "#14152B",
    muted: "#5A5F7A",
    grid: "#DCDDEA",
    up: "#2266DE",
    down: "#BA481A",
    accent: "#5B4BE0",
    font: FONT_UI,
    mono: FONT_MONO,
    series: ["#5B4BE0", "#14152B", "#5A5F7A"],
  },
};

export type ThemeOption = "dark" | "light" | Partial<ChartTheme>;

/** Resolves the theme: CSS variables on the host win, then the option, then the dark theme. */
export function readTheme(el: Element, option: ThemeOption = "dark"): ChartTheme {
  const base = typeof option === "string" ? THEMES[option] : { ...THEMES.dark, ...option };
  const css = getComputedStyle(el);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const accent = v("--tg-text-accent", base.accent);
  const text = v("--tg-text", base.text);
  const muted = v("--tg-muted", base.muted);
  const fromCss = css.getPropertyValue("--tg-text-accent").trim() !== "";
  return {
    bg: v("--tg-bg", base.bg),
    text,
    muted,
    grid: v("--tg-border", base.grid),
    up: v("--tg-chart-candle-up", base.up),
    down: v("--tg-chart-candle-down", base.down),
    accent,
    font: v("--tg-font-ui", base.font),
    mono: v("--tg-font-mono", base.mono),
    // Lines: accent, then text, then muted.
    series: fromCss ? [accent, text, muted] : base.series,
  };
}
