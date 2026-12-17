import { sounds, type SoundId } from "@/theme/assets";

let audio: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext;
  if (!Ctx) return null;
  if (!audio) audio = new Ctx();
  if (audio.state === "suspended") void audio.resume();
  return audio;
}

/** A quiet synth bed. Starts on the first tap, and stops when sound is off. */
export function bindAmbientPad(enabled: boolean): () => void {
  if (!enabled || typeof window === "undefined") return () => {};
  let stopped = false;
  let osc: OscillatorNode | null = null;
  const start = () => {
    if (stopped || osc) return;
    const ctx = context();
    if (!ctx) return;
    const gain = ctx.createGain();
    osc = ctx.createOscillator();
    osc.type = sounds.pad.wave;
    osc.frequency.value = sounds.pad.freq;
    gain.gain.value = sounds.pad.gain;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
  };
  window.addEventListener("pointerdown", start);
  return () => {
    stopped = true;
    window.removeEventListener("pointerdown", start);
    osc?.stop();
    osc = null;
  };
}

export function playSound(id: SoundId, enabled: boolean): void {
  if (!enabled) return;
  const ctx = context();
  const preset = sounds[id];
  if (!ctx || !preset) return;
  const notes = "notes" in preset ? preset.notes : [preset.freq];
  notes.forEach((freq, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = preset.wave;
    osc.frequency.value = freq;
    gain.gain.value = preset.gain;
    osc.connect(gain);
    gain.connect(ctx.destination);
    const start = ctx.currentTime + index * (preset.dur + 0.02);
    osc.start(start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + preset.dur);
    osc.stop(start + preset.dur + 0.02);
  });
}
