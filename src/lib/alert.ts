// Aviso de fin de temporizador: tres pitidos (Web Audio, sin ficheros) y vibración.
// Todo es opcional: si el navegador no lo permite, no falla.

function playBeeps(): void {
  const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    return;
  }
  const context = new AudioCtx();
  [0, 0.35, 0.7].forEach((offset) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, context.currentTime + offset);
    gain.gain.exponentialRampToValueAtTime(0.4, context.currentTime + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + offset + 0.25);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(context.currentTime + offset);
    oscillator.stop(context.currentTime + offset + 0.3);
  });
  setTimeout(() => void context.close(), 1500);
}

export function alertTimerFinished(): void {
  try {
    playBeeps();
  } catch {
    // sin audio
  }
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate([300, 150, 300, 150, 300]);
  }
}
