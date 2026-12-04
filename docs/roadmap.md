# Roadmap

Glot Charts starts as a small Canvas 2D library for the web and grows into a GPU-rendered library for web, desktop and mobile. Everything below is planned; nothing here is a release date.

| Step  | What                                                                                                                                                                                                                      | Status          |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| 0.1   | Canvas 2D core for the web: candles, plot lines, a lower pane, shape marks, fills, trade marks, crosshair, pan and zoom, built-in dark and light themes, attribution, `createChart` and live `update`, npm and CDN builds | This repository |
| 0.2   | Public API in the shape below (`createChart`, series objects, `setData` and `update` for live bars), volume bars, price and time scales with locales, keyboard control and screen-reader descriptions                     | Planned         |
| 0.3   | WebGL2 renderer for large data sets, with the Canvas 2D renderer as fallback                                                                                                                                              | Planned         |
| 0.x   | Drawing tools, multiple panes, a `Datafeed` interface for live data                                                                                                                                                       | Planned         |
| Later | A Rust core rendered through wgpu (WebGPU, Metal, Vulkan, DirectX 12) with packages for Swift, Kotlin and Rust apps; a compatibility layer for common chart APIs                                                          | Planned         |

## API shape under consideration

```ts
import { createChart, CandleSeries } from "@tradeglotnpm/charts";

const chart = createChart(document.getElementById("chart")!, {
  theme: "dark", // "dark" | "light" | your own colors
  attributionLogo: true, // the default; see docs/attribution.md
  timeZone: "UTC",
});
const candles = chart.addSeries(CandleSeries);
candles.setData([{ time: 1764633600, open: 4101.2, high: 4110.8, low: 4098.5, close: 4108.3 }]);
candles.update({ time: 1764637200, open: 4108.3, high: 4116.9, low: 4105.0, close: 4116.4 });
```

Performance targets for the GPU renderer: 60 frames per second while panning 10,000 candles with 20 indicators on a mid-range device; the web core under 120 KB gzip; live updates redraw only what changed.
