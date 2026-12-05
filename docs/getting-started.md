# Getting started

Glot Charts draws candles, indicator lines, marks and trades on a Canvas 2D element. It has no run-time dependencies and works with any framework or none.

> Try it first in the [live demo](https://tradeglot.github.io/glot-charts/).

## 1. Install

Package manager:

```bash
npm install @tradeglotnpm/charts
```

Script tag from a CDN (global `GlotCharts`):

```html
<script src="https://cdn.jsdelivr.net/npm/@tradeglotnpm/charts@0.1/dist/glot-charts.min.js"></script>
```

ES module from a CDN:

```html
<script type="module">
  import { createChart } from "https://cdn.jsdelivr.net/npm/@tradeglotnpm/charts@0.1/dist/glot-charts.esm.min.js";
</script>
```

From source:

```bash
pnpm install
pnpm --filter @tradeglotnpm/charts build   # writes packages/charts/dist/
```

## 2. Draw a chart

```html
<div id="chart" style="height: 480px"></div>
```

```ts
import { createChart } from "@tradeglotnpm/charts";

const chart = createChart(document.getElementById("chart")!, { theme: "dark" });
chart.setData({
  bars: [
    { time: Date.UTC(2026, 0, 5, 0), open: 4101.2, high: 4110.8, low: 4098.5, close: 4108.3 },
    { time: Date.UTC(2026, 0, 5, 1), open: 4108.3, high: 4116.9, low: 4105.0, close: 4116.4 },
  ],
});
```

`time` is Unix time in milliseconds, UTC. The chart fills its host element, so give the host a height.

## 3. Live bars

```ts
chart.update({
  time: Date.UTC(2026, 0, 5, 1),
  open: 4108.3,
  high: 4118.0,
  low: 4105.0,
  close: 4117.2,
}); // same time: replaces the last bar
chart.update({
  time: Date.UTC(2026, 0, 5, 2),
  open: 4117.2,
  high: 4117.2,
  low: 4117.2,
  close: 4117.2,
}); // later time: appends
```

## 4. Indicator lines and trades

```ts
chart.setData({
  bars,
  series: [
    { name: "EMA 20", values: ema20, overlay: true }, // on the price pane
    { name: "RSI 14", values: rsi14, overlay: false }, // in the lower pane
  ],
  trades: [{ side: "buy", entryTime, entryPrice, exitTime, exitPrice }],
});
```

## 5. Theme

`theme: "dark"` (default) or `"light"`, or your own colors: `{ bg: "#101010", up: "#2f7cf6", down: "#f2782f" }`. Switch at run time with `chart.setTheme("light")`. If the page sets the TradeGlot CSS variables (`--tg-bg`, `--tg-text`, `--tg-chart-candle-up`, ...), the chart follows them.

## 6. Clean up

Call `chart.dispose()` when the host element goes away (for example in a React effect cleanup or a Vue `onBeforeUnmount`). See [examples](../examples/README.md) for React, Vue and plain HTML.

## 7. Many series, price lines and your own drawings

For a trading screen where series come and go, use `createTimeChart`: add candles, lines and histograms one by one, put price lines (entry, stop, target) and markers on them, and draw zones of your own with `addOverlay`. See the [API reference](api.md#time-chart-series-api).

## Bundlers

The logo is loaded from `assets/glot-charts-attribution.svg` next to the module. Some development servers (for example Vite's dependency pre-bundling) move the module, so the relative URL breaks. Import the file and pass it in:

```ts
import logo from "@tradeglotnpm/charts/assets/glot-charts-attribution.svg?url"; // Vite
createTimeChart(el, { attributionSrc: logo });
```

## Attribution

The small Glot Charts logo is on by default. You may turn it off (`attributionLogo: false`) if you credit Glot Charts with a link on a public page of your product; see [attribution](attribution.md).

Next: the [API reference](api.md).
