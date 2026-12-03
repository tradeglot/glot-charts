// Default look of the legend and data label. Injected once per document inside :where(), so it
// has zero specificity and any rule on the host page overrides it. Colors come from the theme
// through custom properties that the chart sets on its element on every frame.
import type { ChartTheme } from "./theme";

const CSS = `
:where(.glot-chart-legend){position:absolute;left:8px;top:6px;right:80px;font:12px var(--glot-chart-mono);color:var(--glot-chart-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
:where(.glot-chart-label){position:absolute;right:80px;bottom:30px;font:600 12px var(--glot-chart-font);color:var(--glot-chart-muted);border:1px solid var(--glot-chart-grid);border-radius:999px;padding:2px 10px;pointer-events:none}
`;

export function injectStyles(doc: Document): void {
  if (doc.querySelector("style[data-glot-charts]")) return;
  const style = doc.createElement("style");
  style.dataset.glotCharts = "";
  style.textContent = CSS;
  doc.head.append(style);
}

export function applyThemeVars(el: HTMLElement, th: ChartTheme): void {
  el.style.setProperty("--glot-chart-text", th.text);
  el.style.setProperty("--glot-chart-muted", th.muted);
  el.style.setProperty("--glot-chart-grid", th.grid);
  el.style.setProperty("--glot-chart-font", th.font);
  el.style.setProperty("--glot-chart-mono", th.mono);
}
