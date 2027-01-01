/** Sound cues, made in the browser, so there are no audio files to load. */

const KEY = "sound";
/** A cue that had to wait longer than this, in ms, no longer fits the action. */
const LATE = 150;
/** Quick sweeps over many projects shouldn't turn into a buzz, in ms. */
const GAP = 45;

/** A rising scale, so neighbouring projects sound related but not the same. */
const NOTES = [392, 440, 523, 587, 659, 784, 880];

function tone(
  ctx: BaseAudioContext,
  out: AudioNode,
  [from, to]: [number, number],
  level: number,
  length: number,
) {
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length * 0.7);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(level, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + length);
}

function air(
  ctx: BaseAudioContext,
  out: AudioNode,
  [from, to]: [number, number],
  level: number,
  length: number,
  peak: number,
) {
  const t = ctx.currentTime;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.1;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(level, t + length * peak);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  noise.connect(filter).connect(gain).connect(out);
  noise.start(t);
}

type Cue = (ctx: BaseAudioContext, out: AudioNode, project: number) => void;

export const cues = {
  /** A slat or print under the mouse, or the next card on a phone. */
  tick(ctx, out, project) {
    const note = NOTES[project % NOTES.length];
    tone(ctx, out, [note * 1.06, note], 0.09, 0.11);
    air(ctx, out, [3200, 1800], 0.12, 0.03, 0.1);
  },
  /** Going to a project's page. */
  go(ctx, out) {
    tone(ctx, out, [520, 780], 0.16, 0.13);
  },
  zoomIn(ctx, out) {
    tone(ctx, out, [240, 480], 0.2, 0.16);
  },
  zoomOut(ctx, out) {
    tone(ctx, out, [420, 210], 0.17, 0.15);
  },
  folderOpen(ctx, out) {
    air(ctx, out, [350, 2400], 0.3, 0.5, 0.45);
    tone(ctx, out, [150, 300], 0.14, 0.3);
  },
  folderClose(ctx, out) {
    air(ctx, out, [2200, 300], 0.26, 0.45, 0.35);
    tone(ctx, out, [280, 120], 0.12, 0.32);
  },
} satisfies Record<string, Cue>;

let ctx: AudioContext | undefined;
let lastTick = 0;

/**
 * Browsers keep a page silent until the visitor first clicks, taps or presses a
 * key. Cues before that are dropped.
 */
export function play(name: keyof typeof cues, project = 0) {
  if (!isSoundOn() || typeof AudioContext === "undefined") return;
  const asked = performance.now();
  if (name === "tick") {
    if (asked - lastTick < GAP) return;
    lastTick = asked;
  }
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    const wake = () => {
      if (ctx!.state !== "running") ctx!.resume().catch(() => {});
    };
    for (const type of ["pointerdown", "pointerup", "keydown"])
      addEventListener(type, wake, { passive: true, capture: true });
  }
  const context = ctx;
  const start = () => cues[name](context, context.destination, project);
  if (context.state === "running") return start();
  context.resume().then(
    () => performance.now() - asked < LATE && start(),
    () => {},
  );
}

const listeners = new Set<() => void>();
let on: boolean | undefined;

/** On unless the visitor turned it off, which is remembered. */
export function isSoundOn() {
  if (on === undefined) {
    try {
      on = localStorage.getItem(KEY) !== "off";
    } catch {
      on = true;
    }
  }
  return on;
}

export function setSound(next: boolean) {
  on = next;
  try {
    localStorage.setItem(KEY, next ? "on" : "off");
  } catch {
    // Storage is blocked, so the choice lasts until the page closes.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
