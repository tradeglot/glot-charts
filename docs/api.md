# API reference (0.1)

Everything below is exported from `@tradeglotnpm/charts` (ES module) and, in the script-tag build, from the `GlotCharts` global. The API is a preview and may change before 1.0; changes are listed in the [changelog](../CHANGELOG.md).

## createChart(host, options?)

Creates a chart inside `host` and returns a `GlotChart`. The chart fills its host, so give the host a size (for example `height: 480px`). Same as `new GlotChart(host, options)`.

### ChartOptions

| Option            | Type                                           | Default                  | Meaning                                                                                                                        |
| ----------------- | ---------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `theme`           | `"dark"` \| `"light"` \| `Partial<ChartTheme>` | `"dark"`                 | Built-in theme or your own colors (missing colors come from the dark theme). TradeGlot `--tg-*` CSS variables on the page win. |
| `attributionLogo` | `boolean`                                      | `true`                   | The Glot Charts logo. Turning it off requires the credit and link described in [attribution](attribution.md).                  |
| `attributionHref` | `string`                                       | `https://tradeglot.com/` | Where the logo links.                                                                                                          |
| `attributionSrc`  | `string`                                       | the SVG in `assets/`     | URL of the logo image.                                                                                                         |
| `onBarClick`      | `(bar: number) => void`                        | none                     | Called with the index of the clicked bar (a click, not a drag).                                                                |

## GlotChart

| Member                     | Meaning                                                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `setData(data, keepView?)` | Replaces everything the chart draws. With `keepView: true` the visible range stays where the user left it, unless it was at the newest bar. |
| `update(bar)`              | Live data: a bar with the same `time` as the last bar replaces it, a later bar is appended. An older bar throws a `RangeError`.             |
| `setTheme(theme)`          | Switches theme without recreating the chart.                                                                                                |
| `getData()`                | The `ChartData` the chart currently draws.                                                                                                  |
| `mark(bar \| null)`        | Highlights one bar and scrolls it into view; `null` clears it.                                                                              |
| `refresh()`                | Redraws, for example after the page changed its CSS variables.                                                                              |
| `dispose()`                | Removes the chart and stops its observers. Call it when the host goes away.                                                                 |
| `el`                       | The chart's root element (`div.glot-chart`).                                                                                                |

The user can drag to pan, use the wheel to zoom, and hover for the crosshair and legend. The time axis is UTC.

## ChartData

| Field    | Type            | Meaning                                                           |
| -------- | --------------- | ----------------------------------------------------------------- |
| `bars`   | `Bar[]`         | Candles, oldest first. Required.                                  |
| `series` | `LineSeries[]`  | Indicator lines, on price (`overlay: true`) or in one lower pane. |
| `trades` | `TradeMark[]`   | Entry (triangle) and exit (ring) marks.                           |
| `shapes` | `ShapeSeries[]` | A shape on each bar where `values[i]` is true.                    |
| `fills`  | `FillSeries[]`  | The area between two line series, by name, colored per bar.       |
| `label`  | `string`        | A small label in the corner, for example "Sample data".           |

### Bar

`{ time, open, high, low, close }`. `time` is Unix time in **milliseconds**, UTC. Prices are numbers used for drawing only; keep exact decimal values in your own data for anything shown as money.

### LineSeries

| Field     | Type                 | Meaning                                                    |
| --------- | -------------------- | ---------------------------------------------------------- |
| `name`    | `string`             | Shown in the legend.                                       |
| `values`  | `(number \| null)[]` | One value per bar; `null` leaves a gap.                    |
| `overlay` | `boolean`            | `true` draws on the price pane, `false` in the lower pane. |
| `colors`  | `(string \| null)[]` | Optional color per bar; `null` keeps the theme color.      |

### ShapeSeries

`{ name, values: boolean[], shape, at, text?, colors? }`. `shape` is one of `triangle_up`, `triangle_down`, `arrow_up`, `arrow_down`, `circle`, `square`, `diamond`, `cross`, `x_cross`, `label_up`, `label_down`, `flag`. `at` is `above_bar`, `below_bar`, `top` or `bottom`.

### FillSeries

`{ name, a, b, colors }`: fills between the line series named `a` and `b`, with one color (or `null`) per bar.

### TradeMark

`{ side: "buy" | "sell", entryTime, entryPrice, exitTime, exitPrice }`. Times in Unix ms.

### Colors

A color you pass is drawn as written: `#RRGGBB`, `#RRGGBBAA`, a CSS color name, or a theme name (`up`, `down`, `accent`, `neutral`). The chart's own frame, grid and text use the theme.

## Themes

| Export                        | Meaning                                                                      |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `THEMES.dark`, `THEMES.light` | The built-in `ChartTheme` objects. Up is blue, down is orange.               |
| `readTheme(el, option?)`      | The theme the chart would use inside `el`.                                   |
| `ChartTheme`                  | `{ bg, text, muted, grid, up, down, accent, font, mono, series: string[] }`. |

The legend (`.glot-chart-legend`) and label (`.glot-chart-label`) have default styles with zero specificity, so any CSS on your page overrides them.

## Helpers

| Export                                | Meaning                                                                          |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| `barsFromCsv(text)`                   | Parses CSV with a `time,open,high,low,close` header (time in Unix ms) into bars. |
| `bisect(bars, time)`                  | Index of the last bar at or before `time`.                                       |
| `formatNumber(v, decimals)`           | International number format, for example `4,116.40`.                             |
| `resolveColor(color, theme)`          | Resolves a program color or theme name to a CSS color (`null` when unset).       |
| `VERSION`                             | The package version.                                                             |
| `ATTRIBUTION_SRC`, `ATTRIBUTION_HREF` | Default logo image and link.                                                     |
