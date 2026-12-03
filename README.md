# Glot Charts

An open-source financial chart library from TradeGlot: candles, indicator lines, shape marks, filled areas and trade marks, with crosshair, pan and zoom. Up is blue and down is orange by default.

> **Status: 0.1 preview, in development.** This first version is a Canvas 2D library for the web, used by Glot Studio. The public API will change before 1.0; see the [roadmap](docs/roadmap.md). The package is not on npm yet.

## Quick look

```ts
import { GlotChart, barsFromCsv } from "@tradeglot/charts";

const chart = new GlotChart(document.getElementById("chart")!, { theme: "dark" });
chart.setData({
  bars: barsFromCsv(csvText), // time (Unix ms UTC), open, high, low, close
  series: [{ name: "EMA 20", values: ema20, overlay: true }],
  trades: [],
  label: "Sample data",
});
```

The chart follows the page's TradeGlot CSS variables (`--tg-*`) when they are set, otherwise the built-in `dark` or `light` theme, or the colors you pass.

## Attribution

The chart shows a small "Glot Charts" logo by default (`attributionLogo: true`). You may turn it off if you credit Glot Charts with a link on a public page of your product. Details: [docs/attribution.md](docs/attribution.md) and [NOTICE](NOTICE).

## Layout

| Path                                 | Content                                                                 |
| ------------------------------------ | ----------------------------------------------------------------------- |
| [`packages/charts`](packages/charts) | `@tradeglot/charts`: the library (TypeScript, no run-time dependencies) |
| [`docs/`](docs/)                     | Attribution rules and roadmap                                           |

## Develop

```bash
pnpm install
just check
```

License: Apache 2.0 with the attribution notice in [NOTICE](NOTICE). Contributions need a signed [CLA](CLA.md); see [CONTRIBUTING.md](CONTRIBUTING.md). Names and logos: [TRADEMARKS.md](TRADEMARKS.md).

Charts show past prices. Trading involves risk of loss.
