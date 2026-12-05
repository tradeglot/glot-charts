// The Glot Charts attribution link of a time chart.
import { ATTRIBUTION_HREF, ATTRIBUTION_SRC } from "../attribution";
import type { TimeChartOptions } from "./types";

// Attribution (NOTICE): on by default; turning it off requires a credit and link on a public
// page of the product (docs/attribution.md).
export function attributionLink(opts: TimeChartOptions): HTMLAnchorElement {
  const link = document.createElement("a");
  link.className = "glot-chart-attribution";
  link.href = opts.attributionHref ?? ATTRIBUTION_HREF;
  link.target = "_blank";
  link.rel = "noopener";
  link.title = "Charts by Glot Charts (TradeGlot)";
  const axisH = opts.timeAxisHeight ?? 24;
  link.style.cssText = `position:absolute;left:8px;bottom:${axisH + 6}px;height:18px;opacity:0.7;z-index:3`;
  const img = document.createElement("img");
  img.src = opts.attributionSrc ?? ATTRIBUTION_SRC;
  img.alt = "Glot Charts";
  img.height = 18;
  img.style.cssText = "height:18px;display:block";
  link.append(img);
  return link;
}
