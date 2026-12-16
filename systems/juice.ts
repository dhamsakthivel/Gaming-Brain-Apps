/** Shared tap feedback. Misses stay quiet. Shake stays under 4px and off when motion is reduced. */
export function tapJuice(ok: boolean, sound: boolean, motion: boolean): void {
  if (ok && sound && typeof window !== "undefined") {
    const AudioCtx = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const context = new AudioCtx();
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.frequency.value = 660;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start();
      osc.stop(context.currentTime + 0.06);
      window.setTimeout(() => void context.close(), 200);
    }
  }
  if (ok && motion && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(12);
  }
}
