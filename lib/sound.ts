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
