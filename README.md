<!-- tradeglot:header -->
<div align="center">

# Glot Charts

**An open-source financial chart library for the web: candles, indicator lines, marks and trades.**

[![Status](https://img.shields.io/badge/status-preview%200.2-lightgrey)](#status)
[![npm](https://img.shields.io/npm/v/@tradeglotnpm/charts)](https://www.npmjs.com/package/@tradeglotnpm/charts)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Part of TradeGlot](https://img.shields.io/badge/part%20of-TradeGlot-0b1f3a)](https://github.com/tradeglot)

[Live demo](https://tradeglot.github.io/glot-charts/) · [Language spec](https://github.com/tradeglot/glot-spec) · [All repositories](https://github.com/tradeglot) · [tradeglot.com](https://tradeglot.com)

</div>
<!-- /tradeglot:header -->

An open-source financial chart library from TradeGlot: candles, indicator lines, shape marks, filled areas and trade marks, with crosshair, pan and zoom. Up is blue and down is orange by default.

<a id="status"></a>

> **Status: 0.2 preview, in development.** A Canvas 2D library for the web, used by Glot Studio. Published on npm as [`@tradeglotnpm/charts`](https://www.npmjs.com/package/@tradeglotnpm/charts). The public API may change before 1.0; see the [roadmap](docs/roadmap.md).

- No run-time dependencies, about 12 KB gzip (script-tag build; CI keeps it under 20 KB)
- Two ways in: `createChart` for one data set, or `createTimeChart` for series you manage one by one, with price lines, markers and your own overlays
- ES module with TypeScript types, plus a script-tag build (`GlotCharts` global)
- Dark and light themes or your own colors; live bars with `update()`
- Works with plain HTML, React, Vue or any framework ([examples](examples/README.md))

## Install

```bash
npm install @tradeglotnpm/charts
```

```html
<script src="https://cdn.jsdelivr.net/npm/@tradeglotnpm/charts@0.2/dist/glot-charts.min.js"></script>
```

Live demo: [tradeglot.github.io/glot-charts](https://tradeglot.github.io/glot-charts/). To build from source: `pnpm install && pnpm --filter @tradeglotnpm/charts build`, then use `packages/charts/dist/`.

## Quick start

```ts
import { createChart } from "@tradeglotnpm/charts";

const chart = createChart(document.getElementById("chart")!, { theme: "dark" }); // give #chart a height
chart.setData({
  bars: [{ time: Date.UTC(2026, 0, 5), open: 4101.2, high: 4110.8, low: 4098.5, close: 4108.3 }],
  series: [{ name: "EMA 20", values: [4104.1], overlay: true }], // optional indicator lines
});
chart.update({
  time: Date.UTC(2026, 0, 5, 1),
  open: 4108.3,
  high: 4116.9,
  low: 4105.0,
  close: 4116.4,
});
```

Read next: [getting started](docs/getting-started.md), [API reference](docs/api.md), [examples](examples/README.md) (try `examples/vanilla` in a browser), [changelog](CHANGELOG.md).

## Attribution

The chart shows a small "Glot Charts" logo by default (`attributionLogo: true`). You may turn it off if you credit Glot Charts with a link on a public page of your product. Details: [docs/attribution.md](docs/attribution.md) and [NOTICE](NOTICE).

## Layout

| Path                                 | Content                                                                    |
| ------------------------------------ | -------------------------------------------------------------------------- |
| [`packages/charts`](packages/charts) | `@tradeglotnpm/charts`: the library (TypeScript, no run-time dependencies) |
| [`examples/`](examples/)             | Plain HTML, React and Vue examples with synthetic data                     |
| [`docs/`](docs/)                     | Getting started, API reference, attribution rules, roadmap                 |

## Develop

```bash
pnpm install
just check
```

License: Apache 2.0 with the attribution notice in [NOTICE](NOTICE). Contributions need a signed [CLA](CLA.md); see [CONTRIBUTING.md](CONTRIBUTING.md). Names and logos: [TRADEMARKS.md](TRADEMARKS.md).

Charts show past prices. Trading involves risk of loss.

<!-- tradeglot:footer -->

## Part of the Glot language project

Glot is the trading language of [TradeGlot](https://tradeglot.com), the platform that connects traders' accounts, code and AI tools in one place. Glot brings Pine Script and MQL ideas into one deterministic, AI-friendly language; try it in [Glot Studio (Beta)](https://studio-preview.tradeglot.com/). Everything here is in development and may change before 1.0.

<details>
<summary>All open repositories</summary>

| Area                   | Repository                                                                    | What it is                                         |
| ---------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------- |
| Language and standards | [glot-spec](https://github.com/tradeglot/glot-spec)                           | The language specification and grammar             |
|                        | [tgs](https://github.com/tradeglot/tgs)                                       | TradeGlot Standards and conformance suites         |
| Formats and protocols  | [glot-engine-protocol](https://github.com/tradeglot/glot-engine-protocol)     | Front end to engine protocol and TypeScript client |
|                        | [glot-report-schema](https://github.com/tradeglot/glot-report-schema)         | Backtest report format and validator               |
|                        | [glot-candle-format](https://github.com/tradeglot/glot-candle-format)         | Market data format and Python library              |
| Building blocks        | **glot-charts** (this repository)                                             | Financial chart library for the web                |
|                        | [glot-extension-api](https://github.com/tradeglot/glot-extension-api)         | API for Glot Studio extensions                     |
|                        | [glot-extension-samples](https://github.com/tradeglot/glot-extension-samples) | Sample extensions                                  |
|                        | [glot-studio](https://github.com/tradeglot/glot-studio)                       | Open web IDE for Glot                              |
|                        | [glot-sdk](https://github.com/tradeglot/glot-sdk)                             | TypeScript, Python and Go SDKs                     |
| AI and learning        | [glot-mcp](https://github.com/tradeglot/glot-mcp)                             | MCP server interface for AI assistants             |
|                        | [mcp-hub](https://github.com/tradeglot/mcp-hub)                               | Hosted TradeGlot MCP server: setup and tools       |
|                        | [glot-skills](https://github.com/tradeglot/glot-skills)                       | Agent Skills for writing Glot                      |
|                        | [glot-examples](https://github.com/tradeglot/glot-examples)                   | Sample indicators and strategies                   |
|                        | [vscode-glot](https://github.com/tradeglot/vscode-glot)                       | VS Code extension                                  |

</details>
<!-- /tradeglot:footer -->
