# Changelog

All notable changes to `@tradeglotnpm/charts`. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/); before 1.0, a minor version may change the API.

## [0.1.0] - not yet released

First public preview. Version 0.1.0 has not been published to npm; this entry lists what the first release will contain.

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

[0.1.0]: https://github.com/tradeglot/glot-charts/releases/tag/v0.1.0
