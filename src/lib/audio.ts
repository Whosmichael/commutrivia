/**
 * Commuter-friendly Web Audio API synthesizer.
 * Strictly MUTED by default per commuter etiquette rules.
 */

let audioMuted = true;
let audioCtx: AudioContext | null = null;

export function setAudioMuted(muted: boolean): void {
  audioMuted = muted;
}

export function isAudioMuted(): boolean {
  return audioMuted;
}

function getContext(): AudioContext | null {
  if (audioMuted || typeof window === "undefined") {
    return null;
  }
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function scheduleTone(
  ctx: AudioContext,
  options: {
    type: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    startOffset: number;
    duration: number;
    peakGain: number;
  }
): void {
  const now = ctx.currentTime + options.startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = options.type;
  osc.frequency.setValueAtTime(options.freqStart, now);
  if (options.freqEnd && options.freqEnd !== options.freqStart) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, options.freqEnd),
      now + options.duration
    );
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(options.peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + options.duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + options.duration + 0.015);
}

/** Soft quartz countdown tick for final seconds */
export function playTick(): void {
  const ctx = getContext();
  if (!ctx) return;
  scheduleTone(ctx, {
    type: "sine",
    freqStart: 880,
    freqEnd: 620,
    startOffset: 0,
    duration: 0.045,
    peakGain: 0.045,
  });
}

/** Crisp two-note transit station chime for a correct answer */
export function playCorrect(): void {
  const ctx = getContext();
  if (!ctx) return;
  scheduleTone(ctx, {
    type: "triangle",
    freqStart: 523.25, // C5
    startOffset: 0,
    duration: 0.14,
    peakGain: 0.1,
  });
  scheduleTone(ctx, {
    type: "triangle",
    freqStart: 783.99, // G5
    startOffset: 0.09,
    duration: 0.24,
    peakGain: 0.11,
  });
}

/** Gentle damped low thud for wrong or timed-out stop */
export function playWrong(): void {
  const ctx = getContext();
  if (!ctx) return;
  scheduleTone(ctx, {
    type: "sine",
    freqStart: 165,
    freqEnd: 88,
    startOffset: 0,
    duration: 0.19,
    peakGain: 0.11,
  });
}

/** Warm 4-note terminal arrival fanfare on trip completion */
export function playFanfare(): void {
  const ctx = getContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((freq, idx) => {
    scheduleTone(ctx, {
      type: "triangle",
      freqStart: freq,
      startOffset: idx * 0.085,
      duration: idx === notes.length - 1 ? 0.38 : 0.18,
      peakGain: 0.095,
    });
  });
}
