<!-- tradeglot:header -->
<div align="center">

# Glot Charts

**An open-source financial chart library for the web: candles, indicator lines, marks and trades.**

[![Status](https://img.shields.io/badge/status-preview%200.1-lightgrey)](#status)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Part of TradeGlot](https://img.shields.io/badge/part%20of-TradeGlot-0b1f3a)](https://github.com/tradeglot)

[Language spec](https://github.com/tradeglot/glot-spec) · [All repositories](https://github.com/tradeglot) · [tradeglot.com](https://tradeglot.com)

</div>
<!-- /tradeglot:header -->

An open-source financial chart library from TradeGlot: candles, indicator lines, shape marks, filled areas and trade marks, with crosshair, pan and zoom. Up is blue and down is orange by default.

<a id="status"></a>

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

<!-- tradeglot:footer -->

## Part of the Glot language project

Glot is a trading language by [TradeGlot](https://tradeglot.com) that brings Pine Script and MQL ideas into one deterministic, AI-friendly language. Everything here is in development and may change before 1.0.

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
| AI and learning        | [glot-mcp](https://github.com/tradeglot/glot-mcp)                             | MCP server interface for AI assistants             |
|                        | [glot-skills](https://github.com/tradeglot/glot-skills)                       | Agent Skills for writing Glot                      |
|                        | [glot-examples](https://github.com/tradeglot/glot-examples)                   | Sample indicators and strategies                   |
|                        | [vscode-glot](https://github.com/tradeglot/vscode-glot)                       | VS Code extension                                  |

</details>
<!-- /tradeglot:footer -->
