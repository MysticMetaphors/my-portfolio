/**
 * Moves the project wall: an endless grid of tiles that can be dragged,
 * scrolled and zoomed. One rAF loop writes styles straight to the DOM and
 * stops when everything has settled.
 */

import { projects } from "./content";

export type Origin = { x: number; y: number; width: number; rotate: number };

type Tile = {
  el: HTMLElement;
  col: number;
  row: number;
  project: number;
  zoom: number;
  zoomV: number;
  /** What was last written to the element, to skip writes that change nothing. */
  width: number;
  layer: number;
  opacity: string;
};

type Options = {
  /** Where a project's print sits on screen, so its tiles can fly out of it. */
  origin: (project: number) => Origin | null;
  /** Where its tiles go when the wall closes: inside the pocket, out of sight. */
  pocket: (project: number) => Origin | null;
  onDragWhileZoomed: () => void;
  onClosed: () => void;
};

export const GAP = 8;
const COUNT = projects.length;
const FLY = 720;
const STAGGER = 260;

/** Tile size, and a pool big enough to cover the screen while wrapping. */
export function measure(vw: number, vh: number) {
  // Multiples of 24 keep the 8px dots whole at a 3:2 ratio.
  // Phones get tall 3:4 tiles instead.
  const tall = vw < 700;
  const width = Math.max(216, Math.round((vw * (tall ? 0.75 : 0.27)) / 24) * 24);
  const height = tall ? (width / 3) * 4 : (width / 3) * 2;
  // Whole repeats of the project pattern, so it carries on across the wrap.
  const cols = Math.ceil((Math.ceil(vw / (width + GAP)) + 2) / COUNT) * COUNT;
  let rows = Math.ceil(vh / (height + GAP)) + 2;
  while (!wraps(rows)) rows++;
  return { width, height, cols, rows, tall };
}

/**
 * Which project a cell shows. No tile ever sits next to its twin, as long as
 * there are at least 6 projects.
 */
export const projectAt = (col: number, row: number) => (col + row * 2) % COUNT;

/** Whether twins stay two rows apart where the last row meets the first. */
const wraps = (rows: number) => {
  const shift = projectAt(0, rows - 1);
  return shift > 1 && shift < COUNT - 1 && projectAt(0, rows - 2) !== 0;
};

const mod = (n: number, m: number) => ((n % m) + m) % m;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export class WallEngine {
  private tiles: Tile[];
  private size = { width: 0, height: 0, cols: 0, rows: 0, tall: false };
  private vw = 0;
  private vh = 0;
  private cam = { x: 0, y: 0 };
  private vel = { x: 0, y: 0 };
  private target: { x: number; y: number } | null = null;
  private skew = { x: 0, y: 0 };
  private selected = -1;
  private drag: { id: number; x: number; y: number; moved: boolean } | null = null;
  private suppressClick = false;
  private frame = 0;
  private last = 0;
  private phase: "in" | "live" | "out" = "in";
  /** Time spent in the phase. A slow frame counts as a short one, not a skip. */
  private elapsed = 0;
  /** Measured once per flight: doing it for every tile and frame is slow. */
  private origins: (Origin | null)[] = [];
  private reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  private abort = new AbortController();

  constructor(
    private root: HTMLElement,
    private stage: HTMLElement,
    startProject: number,
    private options: Options,
  ) {
    this.resize();
    this.tiles = [...stage.querySelectorAll<HTMLElement>("[data-tile]")].map(
      (el) => ({
        el,
        col: Number(el.dataset.col),
        row: Number(el.dataset.row),
        project: Number(el.dataset.project),
        zoom: 0,
        zoomV: 0,
        width: 0,
        layer: -1,
        opacity: "",
      }),
    );

    // Centre the project that was clicked, one row down so the grid fills up.
    this.cam = this.centreOf(mod(startProject - 2, COUNT), 1);

    const on = { signal: this.abort.signal };
    root.addEventListener("pointerdown", this.onDown, on);
    root.addEventListener("pointermove", this.onMove, on);
    root.addEventListener("pointerup", this.onUp, on);
    root.addEventListener("pointercancel", this.onUp, on);
    root.addEventListener("click", this.onClickCapture, { ...on, capture: true });
    root.addEventListener("wheel", this.onWheel, { ...on, passive: false });

    this.origins = projects.map((_, i) => options.origin(i));
    delete root.dataset.closing;
    this.wake();
  }

  destroy() {
    this.abort.abort();
    cancelAnimationFrame(this.frame);
  }

  resize() {
    this.vw = this.root.clientWidth;
    this.vh = this.root.clientHeight;
    this.size = measure(this.vw, this.vh);
    if (this.tiles) this.wake();
  }

  select(index: number) {
    this.selected = index;
    this.tiles.forEach((tile) => {
      tile.el.style.setProperty("--delay", `${this.ripple(tile)}ms`);
    });
    if (index >= 0) {
      const { x, y } = this.cellPosition(this.tiles[index]);
      const b = this.block();
      this.target = {
        x: this.cam.x + x + b.dx + b.width / 2 - this.vw / 2,
        y: this.cam.y + y + b.dy + b.height / 2 - this.vh / 2,
      };
    }
    this.vel = { x: 0, y: 0 };
    this.wake();
  }

  /** The others turn to dots one after the other, starting beside the open one. */
  private ripple(tile: Tile) {
    const open = this.tiles[this.selected];
    if (!open) return 0;
    const { cols, rows } = this.size;
    const wrap = (d: number, n: number) => Math.min(d, n - d);
    return Math.round(
      Math.hypot(
        wrap(Math.abs(tile.col - open.col), cols),
        wrap(Math.abs(tile.row - open.row), rows),
      ) * 55,
    );
  }

  /** Brings a tile to the middle, for keyboard focus. */
  reveal(index: number) {
    const { x, y } = this.cellPosition(this.tiles[index]);
    this.target = {
      x: this.cam.x + x + this.size.width / 2 - this.vw / 2,
      y: this.cam.y + y + this.size.height / 2 - this.vh / 2,
    };
    this.wake();
  }

  pan(x: number, y: number) {
    this.target = {
      x: (this.target?.x ?? this.cam.x) + x * (this.size.width + GAP),
      y: (this.target?.y ?? this.cam.y) + y * (this.size.height + GAP),
    };
    this.wake();
  }

  close() {
    if (this.phase === "out") return;
    this.selected = -1;
    this.target = null;
    this.vel = { x: 0, y: 0 };
    this.phase = "out";
    this.elapsed = 0;
    this.origins = projects.map((_, i) => this.options.pocket(i));
    this.root.dataset.closing = "";
    this.wake();
  }

  private centreOf(col: number, row: number) {
    const { width, height } = this.size;
    return {
      x: col * (width + GAP) + width / 2 - this.vw / 2,
      y: row * (height + GAP) + height / 2 - this.vh / 2,
    };
  }

  /** A zoomed tile covers two columns and two rows, or most of a phone. */
  private block() {
    const { width, height } = this.size;
    if (this.size.tall) {
      const w = this.vw - 24;
      const h = Math.min(this.vh * 0.66, w * 1.3);
      return { width: w, height: h, dx: (width - w) / 2, dy: (height - h) / 2 };
    }
    return { width: width * 2 + GAP, height: height * 2 + GAP, dx: 0, dy: 0 };
  }

  private cellPosition(tile: Tile) {
    const { width, height, cols, rows } = this.size;
    const sx = width + GAP;
    const sy = height + GAP;
    return {
      x: mod(tile.col * sx - this.cam.x + sx * 1.5, cols * sx) - sx * 1.5,
      y: mod(tile.row * sy - this.cam.y + sy * 1.5, rows * sy) - sy * 1.5,
    };
  }

  /**
   * Moves a cell out of the way of the tiles that are growing over it. Those
   * beside a growing tile and one row down go right, those under it go down.
   * They move as fast as it grows, so the grid stays closed and never overlaps.
   */
  private pushed(
    cell: { x: number; y: number },
    growing: { x: number; y: number; z: number }[],
  ) {
    const sx = this.size.width + GAP;
    const sy = this.size.height + GAP;
    let { x, y } = cell;
    for (const from of growing) {
      const cols = Math.round((cell.x - from.x) / sx);
      const rows = Math.round((cell.y - from.y) / sy);
      if (cols > 0 && (rows === 0 || rows === 1)) x += from.z * sx;
      else if (cols === 0 && rows > 0) y += from.z * sy;
    }
    return { x, y };
  }

  private onDown = (e: PointerEvent) => {
    this.suppressClick = false;
    if (this.phase === "out" || e.button !== 0 || this.drag) return;
    if ((e.target as Element).closest("[data-no-drag]")) return;
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    if (this.selected < 0) {
      this.vel = { x: 0, y: 0 };
      this.target = null;
    }
  };

  private onMove = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      this.root.setPointerCapture(e.pointerId);
      this.root.dataset.dragging = "";
      if (this.selected >= 0) this.options.onDragWhileZoomed();
      this.target = null;
    }
    d.x = e.clientX;
    d.y = e.clientY;
    this.cam.x -= dx;
    this.cam.y -= dy;
    this.vel.x = mix(this.vel.x, -dx, 0.5);
    this.vel.y = mix(this.vel.y, -dy, 0.5);
    this.wake();
  };

  private onUp = (e: PointerEvent) => {
    if (this.drag?.id !== e.pointerId) return;
    this.suppressClick = this.drag.moved;
    this.drag = null;
    delete this.root.dataset.dragging;
    this.wake();
  };

  private onClickCapture = (e: MouseEvent) => {
    if (!this.suppressClick) return;
    this.suppressClick = false;
    e.preventDefault();
    e.stopPropagation();
  };

  private onWheel = (e: WheelEvent) => {
    if (e.ctrlKey) return;
    e.preventDefault();
    if (this.phase === "out") return;
    if (this.selected >= 0) this.options.onDragWhileZoomed();
    const unit = e.deltaMode === 1 ? 16 : 1;
    this.target = null;
    this.vel.x = clamp(this.vel.x + e.deltaX * unit * 0.09, -60, 60);
    this.vel.y = clamp(this.vel.y + e.deltaY * unit * 0.09, -60, 60);
    this.wake();
  };

  private wake() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    const dt = clamp((now - this.last) / 16.667, 0.2, 3);
    this.elapsed += Math.min(now - this.last, 50);
    this.last = now;
    let busy = false;

    // Camera: spring to a target, or coast on what is left of the drag.
    if (this.target) {
      const k = this.reduce ? 1 : 1 - Math.pow(0.86, dt);
      this.cam.x = mix(this.cam.x, this.target.x, k);
      this.cam.y = mix(this.cam.y, this.target.y, k);
      if (
        Math.hypot(this.target.x - this.cam.x, this.target.y - this.cam.y) < 0.3
      ) {
        this.cam = { ...this.target };
        this.target = null;
      } else busy = true;
    } else if (!this.drag) {
      if (this.reduce && !this.vel.x && !this.vel.y) busy = false;
      this.cam.x += this.vel.x * dt;
      this.cam.y += this.vel.y * dt;
      const friction = Math.pow(this.reduce ? 0.6 : 0.94, dt);
      this.vel.x *= friction;
      this.vel.y *= friction;
      if (Math.hypot(this.vel.x, this.vel.y) < 0.05) this.vel = { x: 0, y: 0 };
      else busy = true;
    } else {
      // Holding still bleeds off speed, so letting go does not fling.
      this.vel.x *= Math.pow(0.8, dt);
      this.vel.y *= Math.pow(0.8, dt);
      if (Math.hypot(this.vel.x, this.vel.y) > 0.05) busy = true;
    }

    // The sheet leans with speed.
    const lean = this.reduce ? 0 : 0.09;
    const wantX = clamp(this.vel.x * lean, -4, 4);
    const wantY = clamp(this.vel.y * lean, -3, 3);
    const s = 1 - Math.pow(0.85, dt);
    this.skew.x = mix(this.skew.x, wantX, s);
    this.skew.y = mix(this.skew.y, wantY, s);
    if (Math.abs(this.skew.x) + Math.abs(this.skew.y) > 0.01) busy = true;
    else this.skew = { x: 0, y: 0 };
    this.stage.style.transform =
      this.skew.x || this.skew.y
        ? `skew(${this.skew.x.toFixed(3)}deg, ${this.skew.y.toFixed(3)}deg)`
        : "";

    const { width, height } = this.size;
    const block = this.block();
    const reach = Math.hypot(this.vw, this.vh) / 2;
    const flying = this.phase !== "live";
    let landed = true;

    this.tiles.forEach((tile, i) => {
      const goal = i === this.selected ? 1 : 0;
      if (tile.zoom !== goal || tile.zoomV) {
        if (this.reduce) {
          tile.zoom = goal;
        } else {
          // Two half steps keep the spring stable on slow frames.
          for (let n = 0; n < 2; n++) {
            tile.zoomV += ((goal - tile.zoom) * 0.045 - tile.zoomV * 0.36) * (dt / 2);
            tile.zoom += tile.zoomV * (dt / 2);
          }
          if (Math.abs(goal - tile.zoom) < 0.0008 && Math.abs(tile.zoomV) < 0.0008) {
            tile.zoom = goal;
            tile.zoomV = 0;
          } else busy = true;
        }
      }
    });

    const growing = this.size.tall
      ? []
      : this.tiles
          .filter((tile) => tile.zoom)
          .map((tile) => ({ z: tile.zoom, ...this.cellPosition(tile) }));

    this.tiles.forEach((tile) => {
      const cell = this.pushed(this.cellPosition(tile), growing);
      const z = tile.zoom;
      const x = cell.x + block.dx * z;
      const y = cell.y + block.dy * z;
      const w = mix(width, block.width, z);
      const h = mix(height, block.height, z);
      const style = tile.el.style;
      if (tile.width !== w) {
        tile.width = w;
        style.width = `${w.toFixed(2)}px`;
        style.height = `${h.toFixed(2)}px`;
      }

      let transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      let opacity = "";
      let layer = z > 0.002 ? 10 + Math.round(z * 10) : 0;

      if (flying) {
        const distance = clamp(
          Math.hypot(x + w / 2 - this.vw / 2, y + h / 2 - this.vh / 2) / reach,
          0,
          1.4,
        );
        const out = this.phase === "out";
        const fly = this.reduce ? 1 : out ? FLY * 0.72 : FLY;
        const wait = this.reduce ? 0 : (out ? 1.4 - distance : distance) * STAGGER * (out ? 0.4 : 1);
        const t = clamp((this.elapsed - wait) / fly, 0, 1);
        if (t < 1) landed = false;
        const p = out ? 1 - easeInOut(t) : easeOut(t);
        const from = this.reduce ? null : this.origins[tile.project];
        if (from) {
          const scale = mix(from.width / w, 1, p);
          const cx = mix(from.x, x + w / 2, p);
          const cy = mix(from.y, y + h / 2, p);
          transform = `translate3d(${(cx - w / 2).toFixed(2)}px, ${(cy - h / 2).toFixed(2)}px, 0) rotate(${(from.rotate * (1 - p)).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        }
        opacity = clamp(out ? 1 : t * 9, 0, 1).toFixed(3);
        // The middle of the wall leaves the folder first, on top.
        layer = 100 - Math.round(distance * 50);
      }

      style.transform = transform;
      if (tile.opacity !== opacity) style.opacity = tile.opacity = opacity;
      if (tile.layer !== layer) style.zIndex = String((tile.layer = layer));
    });

    if (flying) {
      if (landed) {
        if (this.phase === "out") {
          this.options.onClosed();
          return;
        }
        this.phase = "live";
        busy = true;
      } else busy = true;
    }

    if (busy && !this.frame) this.frame = requestAnimationFrame(this.tick);
  };
}
