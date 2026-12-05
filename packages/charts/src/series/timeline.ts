// The shared time axis of a time chart: the sorted union of every series' times, and the
// mapping between times and logical bar indexes (fractional between bars, extrapolated outside).

export class Timeline {
  times: number[] = [];
  private index = new Map<number, number>();

  /** Rebuilds from the times of every series. */
  rebuild(lists: readonly (readonly number[])[]): void {
    const all = new Set<number>();
    for (const l of lists) for (const t of l) all.add(t);
    this.times = [...all].sort((a, b) => a - b);
    this.index = new Map(this.times.map((t, i) => [t, i]));
  }

  get length(): number {
    return this.times.length;
  }

  /** Index of an exact time, or undefined. */
  exact(t: number): number | undefined {
    return this.index.get(t);
  }

  /** Typical bar interval: the last gap, or 60 s with fewer than two bars. */
  step(): number {
    const n = this.times.length;
    return n >= 2 ? this.times[n - 1]! - this.times[n - 2]! : 60_000;
  }

  /** Logical index of a time: exact, interpolated between bars, or extrapolated outside. */
  toIndex(t: number): number | null {
    const ts = this.times;
    const n = ts.length;
    if (n === 0) return null;
    const hit = this.index.get(t);
    if (hit !== undefined) return hit;
    if (t < ts[0]!) return n >= 2 ? (t - ts[0]!) / (ts[1]! - ts[0]!) : -1;
    if (t > ts[n - 1]!) return n - 1 + (t - ts[n - 1]!) / this.step();
    let lo = 0;
    let hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (ts[mid]! <= t) lo = mid;
      else hi = mid;
    }
    return lo + (t - ts[lo]!) / (ts[hi]! - ts[lo]!);
  }

  /** Time of a logical index (rounded), extrapolated past the ends. */
  toTime(i: number): number | null {
    const ts = this.times;
    const n = ts.length;
    if (n === 0) return null;
    const k = Math.round(i);
    if (k >= 0 && k < n) return ts[k]!;
    if (k < 0) return ts[0]! + k * (n >= 2 ? ts[1]! - ts[0]! : 60_000);
    return ts[n - 1]! + (k - n + 1) * this.step();
  }
}
