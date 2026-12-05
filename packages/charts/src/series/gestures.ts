// Pointer handling of a time chart: drag to pan, wheel or trackpad to zoom and pan, two-finger
// pinch to zoom, hover for the crosshair, and click (a press without movement).

export interface GestureTarget {
  /** Pan and zoom are on (checked on every event, so a host can turn them off mid-drag). */
  enabled(): boolean;
  viewEnd(): number;
  /** Pan so that the view end becomes `start` shifted by `dx` pixels. */
  pan(start: number, dx: number): void;
  zoom(factor: number, x: number): void;
  hover(x: number | null, y: number): void;
  click(x: number, y: number): void;
}

export class Gestures {
  private pointers = new Map<number, { x: number; y: number }>();
  private drag: { x: number; end: number; moved: boolean } | null = null;
  private pinch = 0;
  private off: (() => void)[] = [];

  constructor(
    private el: HTMLElement,
    private t: GestureTarget,
  ) {
    this.on("wheel", (e) => this.wheel(e as WheelEvent), { passive: false });
    this.on("pointerdown", (e) => this.down(e as PointerEvent));
    this.on("pointermove", (e) => this.move(e as PointerEvent));
    this.on("pointerup", (e) => this.up(e as PointerEvent));
    this.on("pointercancel", (e) => this.end(e as PointerEvent));
    this.on("pointerleave", (e) => {
      if ((e as PointerEvent).pointerType === "mouse") this.t.hover(null, 0);
    });
  }

  private on(type: string, fn: (e: Event) => void, opts?: AddEventListenerOptions): void {
    this.el.addEventListener(type, fn, opts);
    this.off.push(() => this.el.removeEventListener(type, fn, opts));
  }

  private pos(e: { clientX: number; clientY: number }): { x: number; y: number } {
    const r = this.el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private wheel(e: WheelEvent): void {
    if (!this.t.enabled()) return;
    e.preventDefault();
    const { x } = this.pos(e);
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) this.t.pan(this.t.viewEnd(), -e.deltaX);
    else this.t.zoom(Math.exp(-e.deltaY * 0.002), x);
  }

  private down(e: PointerEvent): void {
    const p = this.pos(e);
    this.pointers.set(e.pointerId, p);
    this.el.setPointerCapture?.(e.pointerId);
    if (this.pointers.size === 2) {
      this.drag = null;
      this.pinch = this.spread();
    } else this.drag = { x: p.x, end: this.t.viewEnd(), moved: false };
  }

  private move(e: PointerEvent): void {
    const p = this.pos(e);
    if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, p);
    if (this.pointers.size === 2 && this.pinch > 0) {
      const now = this.spread();
      if (this.t.enabled() && now > 0) {
        const mid = [...this.pointers.values()].reduce((a, q) => a + q.x, 0) / 2;
        this.t.zoom(now / this.pinch, mid);
      }
      this.pinch = now;
      return;
    }
    if (this.drag) {
      const dx = p.x - this.drag.x;
      if (Math.abs(dx) > 3) this.drag.moved = true;
      if (this.drag.moved && this.t.enabled()) this.t.pan(this.drag.end, dx);
    }
    this.t.hover(p.x, p.y);
  }

  private up(e: PointerEvent): void {
    const p = this.pos(e);
    if (this.drag && !this.drag.moved && this.pointers.size === 1) this.t.click(p.x, p.y);
    this.end(e);
  }

  private end(e: PointerEvent): void {
    this.pointers.delete(e.pointerId);
    this.drag = null;
    if (this.pointers.size < 2) this.pinch = 0;
  }

  private spread(): number {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  dispose(): void {
    for (const f of this.off) f();
  }
}
