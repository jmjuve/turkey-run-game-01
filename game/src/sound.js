// Tiny WebAudio synth: gobbles, pickups, hits and jingles, generated on the fly — no audio
// files, no network. Sound starts only after the first user gesture (the browser's rule).
export function createSound() {
  let audio = null;
  let enabled = true;

  function ensure() {
    if (audio) return audio;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio = new AC();
    } catch {
      audio = null;
    }
    return audio;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!enabled) return;
    const ac = ensure();
    if (!ac || ac.state === 'suspended') return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  function gobble() {
    // Two quick descending clucks.
    tone(320, 0.09, 'square', 0.08, 180);
    setTimeout(() => tone(280, 0.12, 'square', 0.08, 150), 90);
  }

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    },
    jump() {
      tone(300, 0.14, 'sine', 0.1, 620);
    },
    dash() {
      tone(220, 0.18, 'sawtooth', 0.07, 880);
    },
    corn() {
      tone(880, 0.08, 'sine', 0.09);
      setTimeout(() => tone(1320, 0.1, 'sine', 0.09), 70);
    },
    feather() {
      tone(660, 0.1, 'triangle', 0.09, 990);
    },
    hit() {
      tone(160, 0.25, 'sawtooth', 0.12, 60);
      gobble();
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 160));
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'triangle', 0.1), i * 120));
      setTimeout(gobble, 500);
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
  };
}
