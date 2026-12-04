# @tradeglotnpm/charts

Open-source financial charts for the web: candles, indicator lines, shape marks, fills and trade marks on Canvas 2D, with crosshair, pan and zoom. No run-time dependencies; about 6 KB gzip. Up is blue and down is orange by default.

> 0.1 is a preview: the API may change before 1.0.

## Install

```bash
npm install @tradeglotnpm/charts
```

Or with a script tag (global `GlotCharts`):

```html
<script src="https://cdn.jsdelivr.net/npm/@tradeglotnpm/charts@0.1/dist/glot-charts.min.js"></script>
```

## Quick start

```ts
import { createChart } from "@tradeglotnpm/charts";

const chart = createChart(document.getElementById("chart")!, { theme: "dark" }); // give #chart a height
chart.setData({
  bars: [{ time: Date.UTC(2026, 0, 5), open: 4101.2, high: 4110.8, low: 4098.5, close: 4108.3 }],
});
chart.update({
  time: Date.UTC(2026, 0, 5, 1),
  open: 4108.3,
  high: 4116.9,
  low: 4105.0,
  close: 4116.4,
});
```

`time` is Unix time in milliseconds, UTC.

## Documentation

- [Live demo](https://tradeglot.github.io/glot-charts/)
- [Getting started](https://github.com/tradeglot/glot-charts/blob/main/docs/getting-started.md)
- [API reference](https://github.com/tradeglot/glot-charts/blob/main/docs/api.md)
- [Examples: plain HTML, React, Vue](https://github.com/tradeglot/glot-charts/tree/main/examples)
- [Changelog](https://github.com/tradeglot/glot-charts/blob/main/CHANGELOG.md)

## License and attribution

Apache 2.0 with an attribution notice (see `NOTICE`). The chart shows a small Glot Charts logo by default; you may turn it off if you credit Glot Charts with a link on a public page of your product ([details](https://github.com/tradeglot/glot-charts/blob/main/docs/attribution.md)).

Charts show past prices. Trading involves risk of loss.
