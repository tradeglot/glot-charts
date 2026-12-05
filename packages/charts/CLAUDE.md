# @tradeglotnpm/charts

Glot Charts core, Canvas 2D preview: candles, plot lines (price pane and one lower pane) with per-bar colors, shape marks, fills, trade marks, crosshair, pan and zoom, bar click.

- Public entry: `src/index.ts` (`createChart`, `GlotChart`, `barsFromCsv`, `THEMES`, `readTheme`, scale helpers, types); reference in `docs/api.md`
- `chart.ts`: DOM component (canvas, legend, label, attribution link); `draw.ts`: one frame; `marks.ts`: program colors, colored lines, fills, shapes; `scale.ts`: pure math; `theme.ts`: built-in dark/light themes and `--tg-*` CSS variables; `styles.ts`: zero-specificity legend/label styles; `attribution.ts`: logo URL (CDN builds inline it)
- `series/`: the time chart (`createTimeChart`): `time-chart.ts` component and API, `series.ts` candle/line/histogram series and price lines, `timeline.ts` shared time axis, `frame.ts` layout and drawing order, `paint.ts` series, markers and price lines, `axes.ts` grid, axes, labels and crosshair, `gestures.ts` pointer input, `logo.ts` attribution link
- Rules: candles blue up / orange down; never gold or teal; program colors drawn as written; attribution on by default (`attributionLogo: true`); time axis in UTC
- Test: `pnpm --filter @tradeglotnpm/charts test` (happy-dom for DOM tests)
- Build: `scripts/build.mjs` (esbuild bundles + tsc declarations into `dist/`); `scripts/check-dist.mjs` loads each build and enforces the gzip budget
- `src/version.ts` must equal `package.json` version (a test checks)
- Depends on: nothing at run time.
