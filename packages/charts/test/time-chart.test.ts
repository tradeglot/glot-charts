// @vitest-environment happy-dom
import { beforeAll, describe, expect, it, vi } from "vitest";
import { createTimeChart, type Bar } from "../src";
import { Timeline } from "../src/series/timeline";
import { spreadLabels, timeText } from "../src/series/axes";

const calls: string[] = [];
// A 2D context that records method names and does nothing else.
const fakeCtx = new Proxy(
  {},
  {
    get: (_t, k) =>
      k === "measureText"
        ? () => ({ width: 40 })
        : typeof k === "string" && /^[a-z]/.test(k)
          ? (..._a: unknown[]) => {
              calls.push(k);
            }
          : undefined,
    set: () => true,
  },
);

beforeAll(() => {
  (globalThis as any).ResizeObserver ??= class {
    observe() {}
    disconnect() {}
  };
  (HTMLCanvasElement.prototype as any).getContext = () => fakeCtx;
  (globalThis as any).requestAnimationFrame = (cb: () => void) => {
    cb();
    return 1;
  };
});

const MIN = 60_000;
const bar = (i: number, close: number): Bar => ({
  time: i * MIN,
  open: close - 1,
  high: close + 2,
  low: close - 2,
  close,
});

function sized(): HTMLDivElement {
  const host = document.createElement("div");
  document.body.append(host);
  return host;
}

function chartWith(n: number) {
  const host = sized();
  const chart = createTimeChart(host, { rightOffset: 0 });
  Object.defineProperty(chart.el, "clientWidth", { value: 872 });
  Object.defineProperty(chart.el, "clientHeight", { value: 424 });
  const candles = chart.addCandles();
  candles.setData(Array.from({ length: n }, (_, i) => bar(i, 4100 + i)));
  return { host, chart, candles };
}

describe("Timeline", () => {
  it("maps exact, in-between and outside times to logical indexes", () => {
    const tl = new Timeline();
    tl.rebuild([
      [0, MIN, 2 * MIN],
      [MIN, 3 * MIN],
    ]);
    expect(tl.times).toEqual([0, MIN, 2 * MIN, 3 * MIN]);
    expect(tl.toIndex(MIN)).toBe(1);
    expect(tl.toIndex(MIN * 1.5)).toBe(1.5);
    expect(tl.toIndex(5 * MIN)).toBe(5);
    expect(tl.toTime(5)).toBe(5 * MIN);
    expect(tl.toTime(-1)).toBe(-MIN);
  });
});

describe("createTimeChart", () => {
  it("keeps series sorted and replaces a point with the same time", () => {
    const { chart, candles } = chartWith(3);
    candles.update(bar(1, 4200));
    candles.update(bar(3, 4300));
    expect(candles.data().map((b) => b.close)).toEqual([4100, 4200, 4102, 4300]);
    expect(chart.getVisibleRange()?.to).toBe(3 * MIN);
  });

  it("converts price and time to pixels and back", () => {
    const { chart, candles } = chartWith(100);
    const y = candles.priceToY(4150)!;
    expect(candles.yToPrice(y)).toBeCloseTo(4150, 6);
    const x = chart.timeToX(50 * MIN)!;
    expect(chart.xToTime(x)).toBe(50 * MIN);
    expect(chart.indexToX(99)).toBeCloseTo(800 - 4, 6); // plot 800 px wide, bar 8 px
  });

  it("sets and reads the visible range by index and by time", () => {
    const { chart } = chartWith(200);
    chart.setVisibleIndexRange({ from: 100, to: 199 });
    expect(chart.options().barSpacing).toBe(8);
    expect(chart.getVisibleIndexRange()).toEqual({ from: 100, to: 199 });
    chart.setVisibleRange({ from: 150 * MIN, to: 199 * MIN });
    expect(chart.getVisibleRange()).toEqual({ from: 150 * MIN, to: 199 * MIN });
    chart.fitContent();
    expect(chart.getVisibleRange()).toEqual({ from: 0, to: 199 * MIN });
  });

  it("reports visible range changes once per change", () => {
    const { chart } = chartWith(200);
    const seen = vi.fn();
    chart.onVisibleRangeChange(seen);
    chart.setVisibleIndexRange({ from: 150, to: 199 });
    chart.invalidate();
    expect(seen).toHaveBeenCalledTimes(1);
  });

  it("autoscale hooks change the price range", () => {
    const { chart } = chartWith(10);
    const rsi = chart.addLine({ autoscale: () => [0, 100] });
    rsi.setData([{ time: 0, value: 50 }]);
    expect(rsi.yToPrice(rsi.priceToY(0)!)).toBeCloseTo(0, 6);
    const top = rsi.yToPrice(0)!;
    expect(top).toBeGreaterThan(4100);
  });

  it("hidden series take no part in the scale", () => {
    const { chart, candles } = chartWith(10);
    const far = chart.addLine({ visible: false });
    far.setData([{ time: 0, value: 10 }]);
    expect(candles.yToPrice(candles.priceToY(4100)!)).toBeCloseTo(4100, 6);
    expect(candles.yToPrice(400)!).toBeGreaterThan(4000);
  });

  it("adds and removes price lines and markers, and draws overlays in order", () => {
    const { chart, candles } = chartWith(10);
    const l = candles.addPriceLine({ price: 4105, color: "#ff0000", title: "SL" });
    expect(candles.lines).toHaveLength(1);
    l.remove();
    expect(candles.lines).toHaveLength(0);
    candles.setMarkers([{ time: 5 * MIN, position: "above", shape: "arrow_down", text: "SELL" }]);
    const order: string[] = [];
    chart.addOverlay({ zOrder: "top", draw: () => order.push("top") });
    const off = chart.addOverlay({ zOrder: "bottom", draw: () => order.push("bottom") });
    expect(order.slice(-2)).toEqual(["bottom", "top"]);
    off();
    order.length = 0;
    chart.invalidate();
    expect(order).toEqual(["top"]);
  });

  it("removes series and disposes", () => {
    const { host, chart } = chartWith(5);
    const line = chart.addLine({ title: "EMA 20" });
    line.setData([{ time: 0, value: 4100 }]);
    chart.removeSeries(line);
    chart.dispose();
    expect(host.querySelector(".glot-chart")).toBeNull();
  });

  it("keeps the attribution logo on by default", () => {
    const { host } = chartWith(1);
    expect(host.querySelector(".glot-chart-attribution")).not.toBeNull();
  });
});

describe("timeText", () => {
  const o = {
    grid: "solid" as const,
    timeVisible: true,
    secondsVisible: false,
    timeLabel: "UTC",
    priceDecimals: undefined,
  };
  it("shows the day when it changes at midnight and the clock otherwise", () => {
    const day = Date.UTC(2026, 11, 5);
    expect(timeText(day, day - MIN, MIN, o)).toBe("5 Dec");
    expect(timeText(day + 90 * MIN, day, MIN, o)).toBe("01:30");
    expect(timeText(Date.UTC(2027, 0, 1), day, 86_400_000, o)).toBe("2027");
  });
});

describe("spreadLabels", () => {
  it("moves overlapping labels apart and keeps them above the bottom", () => {
    expect(spreadLabels([100, 105, 300])).toEqual([100, 118, 300]);
    expect(spreadLabels([95, 100], 100)).toEqual([82, 100]);
  });
});
