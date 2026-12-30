const SOUND_PREF_KEY = 'wingo777_sound_enabled_v1';

let sharedAudioCtx: AudioContext | null = null;
let pendingUnlockHooked = false;
let queuedEffect: 'win' | 'loss' | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function isSoundEnabled(): boolean {
  try {
    if (typeof window === 'undefined') return true;
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setSoundEnabledPref(enabled: boolean): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SOUND_PREF_KEY, enabled ? 'true' : 'false');
    }
  } catch {
    // Ignore storage quota errors
  }
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType,
  peakGain: number
) {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

function playWinMelody(ctx: AudioContext) {
  // Cheerful ascending major arpeggio: C5 -> E5 -> G5 -> C6 with warm shimmer
  scheduleTone(ctx, 523.25, 0.0, 0.16, 'triangle', 0.15);
  scheduleTone(ctx, 659.25, 0.09, 0.16, 'triangle', 0.15);
  scheduleTone(ctx, 783.99, 0.18, 0.18, 'triangle', 0.16);
  scheduleTone(ctx, 1046.5, 0.27, 0.36, 'sine', 0.18);
  scheduleTone(ctx, 1567.98, 0.3, 0.28, 'sine', 0.07);
}

function playLossTone(ctx: AudioContext) {
  // Soft, short, neutral two-note notification: E4 -> D4
  scheduleTone(ctx, 329.63, 0.0, 0.16, 'sine', 0.09);
  scheduleTone(ctx, 293.66, 0.13, 0.22, 'sine', 0.08);
}

function attachUnlockListener() {
  if (pendingUnlockHooked || typeof window === 'undefined') return;
  pendingUnlockHooked = true;
  const unlock = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (queuedEffect && isSoundEnabled()) {
            const effect = queuedEffect;
            queuedEffect = null;
            if (effect === 'win') playWinMelody(ctx);
            else playLossTone(ctx);
          }
        })
        .catch(() => {});
    }
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    pendingUnlockHooked = false;
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
}

export function unlockGameAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {
      attachUnlockListener();
    });
  }
}

export function playBetResultSound(outcome: 'win' | 'loss'): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    queuedEffect = outcome;
    attachUnlockListener();
    ctx
      .resume()
      .then(() => {
        if (queuedEffect === outcome && isSoundEnabled()) {
          queuedEffect = null;
          if (outcome === 'win') playWinMelody(ctx);
          else playLossTone(ctx);
        }
      })
      .catch(() => {});
    return;
  }

  queuedEffect = null;
  if (outcome === 'win') playWinMelody(ctx);
  else playLossTone(ctx);
}
