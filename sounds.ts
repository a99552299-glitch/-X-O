// Original synthesized sound effects via the Web Audio API.
// No external audio files: works on iOS Safari and Android Chrome.
//
// Key detail for mobile browsers: the AudioContext starts "suspended" until a
// user gesture unlocks it. All envelope events must be scheduled AFTER the
// context is running, otherwise they land in the past and produce silence.

type NoteSpec = {
  freq: number;
  start: number;
  dur: number;
  type: OscillatorType;
  gain: number;
};

const ENABLED_KEY = 'x-o-sound-enabled';
const VOLUME_KEY = 'x-o-sound-volume';

function readEnabled(): boolean {
  try {
    return localStorage.getItem(ENABLED_KEY) !== 'off';
  } catch {
    return true;
  }
}

function readVolume(): number {
  try {
    const raw = localStorage.getItem(VOLUME_KEY);
    const n = raw === null ? NaN : Number(raw);
    if (Number.isFinite(n) && n >= 0 && n <= 1) return n;
  } catch {
    /* ignore */
  }
  return 0.7;
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = readEnabled();
let volume = readVolume();
let activeStop: (() => void) | null = null;

type WindowWithAudio = Window &
  typeof globalThis & { webkitAudioContext?: typeof AudioContext };

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as WindowWithAudio;
  const AC = w.AudioContext || w.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = enabled ? volume : 0;
    master.connect(ctx.destination);
  }
  return ctx;
}

/**
 * Create/resume the AudioContext. Must be called from inside a user gesture
 * handler (tap/click/keydown) to satisfy iOS Safari and Android Chrome
 * autoplay policies. Safe to call repeatedly.
 */
export function unlockAudio(): void {
  const c = ensureCtx();
  if (!c) return;
  if (c.state !== 'running') {
    // Fire-and-forget: the promise resolves within the same gesture task.
    void Promise.resolve(c.resume()).catch(() => undefined);
  }
}

/**
 * Install one-time global listeners that unlock audio on the very first
 * user interaction anywhere on the page (belt-and-braces alongside the
 * per-tap unlock in play()).
 */
export function initSoundSystem(): () => void {
  const events = ['pointerdown', 'touchstart', 'touchend', 'keydown'] as const;
  const handler = () => unlockAudio();
  for (const e of events) {
    window.addEventListener(e, handler, { passive: true });
  }
  return () => {
    for (const e of events) {
      window.removeEventListener(e, handler);
    }
  };
}

function applyGain(): void {
  if (ctx && master) {
    const target = enabled ? volume : 0;
    master.gain.setTargetAtTime(target, ctx.currentTime, 0.01);
  }
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
  if (value) unlockAudio();
  applyGain();
  try {
    localStorage.setItem(ENABLED_KEY, value ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function getSoundEnabled(): boolean {
  return enabled;
}

export function setSoundVolume(value: number): void {
  volume = Math.min(1, Math.max(0, value));
  applyGain();
  try {
    localStorage.setItem(VOLUME_KEY, String(volume));
  } catch {
    /* ignore */
  }
}

export function getSoundVolume(): number {
  return volume;
}

async function playNotes(notes: NoteSpec[]): Promise<void> {
  if (!enabled) return;
  const c = ensureCtx();
  if (!c || !master) return;

  // CRITICAL: wait until the context is actually running before scheduling.
  // Scheduling while suspended puts every envelope event in the past and
  // the note is instantly "over" when the context wakes -> silence.
  if (c.state !== 'running') {
    try {
      await c.resume();
    } catch {
      return; // Context could not start (e.g. no gesture yet); stay silent.
    }
    if (c.state === 'suspended' || c.state === 'closed') return;
  }

  // Stop any currently playing effect so sounds never overlap.
  if (activeStop) {
    activeStop();
    activeStop = null;
  }

  const oscs: OscillatorNode[] = [];
  let stopped = false;
  const stopAll = () => {
    if (stopped) return;
    stopped = true;
    for (const o of oscs) {
      try {
        o.stop();
      } catch {
        /* already stopped */
      }
      try {
        o.disconnect();
      } catch {
        /* ignore */
      }
    }
  };
  activeStop = stopAll;

  const now = c.currentTime;
  const t0 = now + 0.015; // small headroom so the first ramp is always future
  for (const n of notes) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = n.type;
    osc.frequency.setValueAtTime(n.freq, t0 + n.start);
    const startAt = t0 + n.start;
    const endAt = startAt + n.dur;
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.exponentialRampToValueAtTime(Math.max(n.gain, 0.001), startAt + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, endAt);
    osc.connect(g);
    g.connect(master);
    osc.start(startAt);
    osc.stop(endAt + 0.03);
    osc.onended = () => {
      try {
        osc.disconnect();
        g.disconnect();
      } catch {
        /* ignore */
      }
    };
    oscs.push(osc);
  }
}

/** Soft satisfying click when a player taps a square. */
export function playClick(): void {
  void playNotes([
    { freq: 620, start: 0, dur: 0.08, type: 'triangle', gain: 0.45 },
    { freq: 930, start: 0, dur: 0.05, type: 'sine', gain: 0.22 },
  ]);
}

/** Distinct lower two-tone sound for the AI's move. */
export function playAiMove(): void {
  void playNotes([
    { freq: 392, start: 0, dur: 0.09, type: 'sine', gain: 0.4 },
    { freq: 494, start: 0.1, dur: 0.12, type: 'sine', gain: 0.4 },
  ]);
}

/** Cheerful rising victory melody. */
export function playVictory(): void {
  const notes: NoteSpec[] = [
    { freq: 523.25, start: 0, dur: 0.15, type: 'triangle', gain: 0.35 },
    { freq: 659.25, start: 0.16, dur: 0.15, type: 'triangle', gain: 0.35 },
    { freq: 783.99, start: 0.32, dur: 0.15, type: 'triangle', gain: 0.35 },
    { freq: 1046.5, start: 0.48, dur: 0.45, type: 'triangle', gain: 0.4 },
    { freq: 1318.5, start: 0.48, dur: 0.45, type: 'sine', gain: 0.18 },
  ];
  void playNotes(notes);
}

/** Distinct descending sound for a draw. */
export function playDraw(): void {
  void playNotes([
    { freq: 440, start: 0, dur: 0.18, type: 'sine', gain: 0.35 },
    { freq: 349.23, start: 0.2, dur: 0.18, type: 'sine', gain: 0.35 },
    { freq: 261.63, start: 0.4, dur: 0.36, type: 'sine', gain: 0.38 },
  ]);
}
