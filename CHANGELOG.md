# Changelog

All notable changes to `@tradeglotnpm/charts`. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/); before 1.0, a minor version may change the API.

## [0.2.0] - 2026-12-05

### Added

- Series API: `createTimeChart(host, options)` and `TimeChart`, with candle, line and histogram series keyed by time on one price scale.
- Price lines with styles, axis labels and titles; markers above, below or on a bar, stacked per time; last value labels and last price line.
- Overlays: your own Canvas drawing below or above the series, with `priceToY`, `timeToX` and the other coordinate helpers.
- Visible range by time or logical index, `fitContent`, `scrollToEnd`, range change and click events.
- Per-series `autoscale` hook, hidden series, grid styles, axis sizes, time zone label, pinch zoom and trackpad pan.

### Changed

- The script-tag build is about 12 KB gzip; its CI budget is now 20 KB.

## [0.1.0] - 2026-12-04

First public preview, published to npm as `@tradeglotnpm/charts`.

### Added

- Canvas 2D chart: candles (blue up, orange down), indicator lines on the price pane and in one lower pane, per-bar colors, shape marks, fills, trade marks, crosshair, pan, zoom and bar click.
- Dark and light themes, custom colors, and the TradeGlot `--tg-*` CSS variables.
- Attribution logo, on by default.
- `createChart(host, options)`, `chart.update(bar)` for live bars, `chart.setTheme(theme)`, `chart.getData()`, `VERSION`.
- Default styles for the legend and data label, with zero specificity so page CSS wins.
- Package layout: a bundled ES module (`dist/index.js`) with TypeScript declarations, a script-tag build with the `GlotCharts` global (`dist/glot-charts.min.js`) and a minified ES module for CDNs (`dist/glot-charts.esm.min.js`), both with the logo inlined.
- Size budget for the script-tag build (12 KB gzip), checked in CI.
- Examples for plain HTML, React and Vue; getting started guide and API reference.
- Release workflow: a version tag builds, checks and publishes the package with provenance.

[0.2.0]: https://github.com/tradeglot/glot-charts/releases/tag/v0.2.0
[0.1.0]: https://github.com/tradeglot/glot-charts/releases/tag/v0.1.0
