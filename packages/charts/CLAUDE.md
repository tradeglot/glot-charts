# @tradeglot/charts

Glot Charts core, Canvas 2D preview: candles, plot lines (price pane and one lower pane) with per-bar colors, shape marks, fills, trade marks, crosshair, pan and zoom, bar click.

- Public entry: `src/index.ts` (`GlotChart`, `barsFromCsv`, `THEMES`, `readTheme`, scale helpers, types)
- `chart.ts`: DOM component (canvas, legend, label, attribution link); `draw.ts`: one frame; `marks.ts`: program colors, colored lines, fills, shapes; `scale.ts`: pure math; `theme.ts`: built-in dark/light themes and `--tg-*` CSS variables
- Rules: candles blue up / orange down; never gold or teal; program colors drawn as written; attribution on by default (`attributionLogo: true`); time axis in UTC
- Test: `pnpm --filter @tradeglot/charts test` (happy-dom for DOM tests)
- Depends on: nothing at run time.
