export function playChime() {
  try {
    const Ctx = window.AudioContext;
    const ctx = new Ctx();
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = "square"; o.frequency.value = f;
      const t = ctx.currentTime + i * 0.13;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.13);
    });
    setTimeout(() => void ctx.close(), 1500);
  } catch { /* audio unavailable */ }
}
export function playCrack() {
  try {
    const ctx = new window.AudioContext();
    [180, 120, 880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = i < 2 ? "sawtooth" : "square"; o.frequency.value = f;
      const t = ctx.currentTime + i * 0.08;
      g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.1);
    });
    setTimeout(() => void ctx.close(), 1000);
  } catch { /* audio unavailable */ }
}
export function playStep() {
  try {
    const ctx = new window.AudioContext();
    [659, 988].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = "square"; o.frequency.value = f;
      const t = ctx.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.1);
    });
    setTimeout(() => void ctx.close(), 600);
  } catch { /* audio unavailable */ }
}
