// @vitest-environment happy-dom
import { beforeAll, describe, expect, it } from "vitest";
import { VERSION, createChart, type Bar } from "../src";
import pkg from "../package.json";

beforeAll(() => {
  (globalThis as any).ResizeObserver ??= class {
    observe() {}
    disconnect() {}
  };
  (HTMLCanvasElement.prototype as any).getContext = () => null;
});

const bar = (time: number, close: number): Bar => ({
  time,
  open: close - 1,
  high: close + 2,
  low: close - 2,
  close,
});

describe("createChart", () => {
  it("draws bars alone, without series or trades", () => {
    const host = document.createElement("div");
    const chart = createChart(host);
    chart.setData({ bars: [bar(0, 4100), bar(60_000, 4101.5)] });
    expect(host.querySelector("canvas")!.getAttribute("aria-label")).toBe("2 bars");
    chart.dispose();
    expect(host.querySelector(".glot-chart")).toBeNull();
  });

  it("update replaces the last bar on the same time and appends a later one", () => {
    const chart = createChart(document.createElement("div"));
    chart.setData({ bars: [bar(0, 4100)] });
    chart.update(bar(0, 4102));
    expect(chart.getData().bars).toHaveLength(1);
    expect(chart.getData().bars[0]!.close).toBe(4102);
    chart.update(bar(60_000, 4116.4));
    expect(chart.getData().bars.map((b) => b.close)).toEqual([4102, 4116.4]);
  });

  it("update rejects a bar older than the last one", () => {
    const chart = createChart(document.createElement("div"));
    chart.setData({ bars: [bar(60_000, 4100)] });
    expect(() => chart.update(bar(0, 4100))).toThrow(RangeError);
  });

  it("setTheme switches without recreating the chart", () => {
    const host = document.createElement("div");
    const chart = createChart(host, { theme: "dark" });
    chart.setTheme("light");
    expect(host.querySelectorAll(".glot-chart")).toHaveLength(1);
  });
});

describe("VERSION", () => {
  it("matches package.json", () => {
    expect(VERSION).toBe(pkg.version);
  });
});
