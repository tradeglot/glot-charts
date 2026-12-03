// @vitest-environment happy-dom
import { beforeAll, describe, expect, it } from "vitest";
import { GlotChart, THEMES, readTheme } from "../src";

beforeAll(() => {
  // happy-dom has no ResizeObserver or canvas drawing; the chart only needs them to exist.
  (globalThis as any).ResizeObserver ??= class {
    observe() {}
    disconnect() {}
  };
  (HTMLCanvasElement.prototype as any).getContext = () => null;
});

describe("attribution", () => {
  it("is on by default and links out in a new tab", () => {
    const host = document.createElement("div");
    new GlotChart(host);
    const link = host.querySelector<HTMLAnchorElement>("a.glot-chart-attribution");
    expect(link).not.toBeNull();
    expect(link!.target).toBe("_blank");
    expect(link!.querySelector("img")!.alt).toBe("Glot Charts");
  });

  it("can be turned off explicitly", () => {
    const host = document.createElement("div");
    new GlotChart(host, { attributionLogo: false });
    expect(host.querySelector(".glot-chart-attribution")).toBeNull();
  });
});

describe("theme", () => {
  it("falls back to the built-in dark theme without CSS variables", () => {
    const t = readTheme(document.createElement("div"));
    expect(t.up).toBe(THEMES.dark.up);
    expect(t.down).toBe(THEMES.dark.down);
  });

  it("uses the light theme or custom colors when asked", () => {
    expect(readTheme(document.createElement("div"), "light").bg).toBe(THEMES.light.bg);
    expect(readTheme(document.createElement("div"), { up: "#0000ff" }).up).toBe("#0000ff");
  });

  it("follows TradeGlot CSS variables on the host", () => {
    const el = document.createElement("div");
    el.style.setProperty("--tg-chart-candle-up", "#123456");
    document.body.append(el);
    expect(readTheme(el).up).toBe("#123456");
  });
});
