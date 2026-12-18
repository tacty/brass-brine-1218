// Tiny WebAudio synth: card flips, clash thuds and end-of-duel chimes.
window.BB = window.BB || {};

BB.Sound = (function makeSound() {
  let ctx = null;
  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, length, type, gainValue) {
    const ac = ensureContext();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime + start);
    gain.gain.setValueAtTime(gainValue || 0.08, ac.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + length + 0.02);
  }
  return {
    flip() { tone(620, 0, 0.09, 'triangle', 0.05); tone(930, 0.05, 0.08, 'triangle', 0.04); },
    clash(win) {
      tone(win ? 196 : 147, 0, 0.28, 'sawtooth', 0.06);
      tone(win ? 587 : 311, 0.08, 0.22, 'triangle', 0.07);
    },
    heal() { tone(523, 0, 0.16, 'sine', 0.06); tone(784, 0.1, 0.2, 'sine', 0.06); },
    fanfare(win) {
      const notes = win ? [523, 659, 784, 1047] : [392, 330, 262, 196];
      notes.forEach((n, i) => tone(n, i * 0.16, 0.34, 'triangle', 0.08));
    },
  };
})();
