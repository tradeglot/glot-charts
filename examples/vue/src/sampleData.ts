// Synthetic hourly bars (a seeded random walk), so the example runs without a data feed.
// Not market prices.
import type { Bar } from "@tradeglotnpm/charts";

export function sampleBars(count = 300, start = Date.UTC(2026, 0, 5)): Bar[] {
  let seed = 42;
  const random = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const bars: Bar[] = [];
  let price = 4100;
  for (let i = 0; i < count; i++) {
    const open = price;
    const close = open + (random() - 0.48) * 12;
    const high = Math.max(open, close) + random() * 6;
    const low = Math.min(open, close) - random() * 6;
    bars.push({ time: start + i * 3_600_000, open, high, low, close });
    price = close;
  }
  return bars;
}
