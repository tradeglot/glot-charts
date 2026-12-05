// Series of a time chart: candles, lines and histograms, each with its own price lines and
// markers. A series keeps its data sorted by time and tells its chart when to redraw.
import type {
  Bar,
  CandleOptions,
  HistogramOptions,
  LineOptions,
  Marker,
  PriceLineOptions,
  SeriesOptions,
  TimeValue,
} from "./types";

/** What a series needs from its chart. */
export interface SeriesHost {
  /** Data changed: rebuild the time axis and redraw. */
  dataChanged(): void;
  /** Only looks changed: redraw. */
  redraw(): void;
  priceToY(price: number): number | null;
  yToPrice(y: number): number | null;
}

export type SeriesKind = "candles" | "line" | "histogram";

/** A horizontal line at one price. */
export class PriceLine {
  constructor(
    private host: SeriesHost,
    public opts: PriceLineOptions,
    private owner: { removePriceLine(l: PriceLine): void },
  ) {}

  update(opts: Partial<PriceLineOptions>): void {
    this.opts = { ...this.opts, ...opts };
    this.host.redraw();
  }

  remove(): void {
    this.owner.removePriceLine(this);
  }
}

/** Insert or replace a point in a time-sorted list. */
function upsert<T extends { time: number }>(list: T[], p: T): void {
  const last = list[list.length - 1];
  if (!last || p.time > last.time) {
    list.push(p);
    return;
  }
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid]!.time < p.time) lo = mid + 1;
    else hi = mid;
  }
  if (list[lo]?.time === p.time) list[lo] = p;
  else list.splice(lo, 0, p);
}

export abstract class Series<P extends { time: number }, O extends SeriesOptions> {
  abstract readonly kind: SeriesKind;
  protected points: P[] = [];
  lines: PriceLine[] = [];
  markers: Marker[] = [];

  constructor(
    protected host: SeriesHost,
    public opts: O,
  ) {}

  /** Replaces the data (any order; sorted by time here). */
  setData(points: readonly P[]): void {
    this.points = [...points].sort((a, b) => a.time - b.time);
    this.host.dataChanged();
  }

  /** Adds a point or replaces the one with the same time. */
  update(point: P): void {
    upsert(this.points, point);
    this.host.dataChanged();
  }

  data(): readonly P[] {
    return this.points;
  }

  times(): number[] {
    return this.points.map((p) => p.time);
  }

  setOptions(opts: Partial<O>): void {
    this.opts = { ...this.opts, ...opts };
    this.host.redraw();
  }

  get visible(): boolean {
    return this.opts.visible !== false;
  }

  addPriceLine(opts: PriceLineOptions): PriceLine {
    const l = new PriceLine(this.host, opts, this);
    this.lines.push(l);
    this.host.redraw();
    return l;
  }

  removePriceLine(l: PriceLine): void {
    const i = this.lines.indexOf(l);
    if (i >= 0) this.lines.splice(i, 1);
    this.host.redraw();
  }

  /** Replaces the markers. */
  setMarkers(markers: readonly Marker[]): void {
    this.markers = [...markers].sort((a, b) => a.time - b.time);
    this.host.redraw();
  }

  priceToY(price: number): number | null {
    return this.host.priceToY(price);
  }

  yToPrice(y: number): number | null {
    return this.host.yToPrice(y);
  }

  /** Low and high of one point, for the scale. */
  abstract span(p: P): [number, number];
  /** The value labels and the last price line use. */
  abstract value(p: P): number;
}

export class CandleSeries extends Series<Bar, CandleOptions> {
  readonly kind = "candles";
  span(p: Bar): [number, number] {
    return [p.low, p.high];
  }
  value(p: Bar): number {
    return p.close;
  }
}

export class LineSeriesApi extends Series<TimeValue, LineOptions> {
  readonly kind = "line";
  span(p: TimeValue): [number, number] {
    return [p.value, p.value];
  }
  value(p: TimeValue): number {
    return p.value;
  }
}

export class HistogramSeries extends Series<TimeValue, HistogramOptions> {
  readonly kind = "histogram";
  span(p: TimeValue): [number, number] {
    const base = this.opts.base ?? 0;
    return [Math.min(base, p.value), Math.max(base, p.value)];
  }
  value(p: TimeValue): number {
    return p.value;
  }
}

export type AnySeries = CandleSeries | LineSeriesApi | HistogramSeries;
