// Synthesised sound, WebAudio only, no files: a hammer clang on a forge,
// a tick on a tile, a dull thud on a miss, a little fanfare at a round's
// end. Sound starts on the first user gesture, so it never auto-plays.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (AudioContext === undefined) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  /** A short tone: frequency, seconds, kind of wave, loudness. */
  function tone(freq, seconds, kind, loud, when = 0) {
    if (muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(loud, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  /** A burst of noise: the hammer hitting the anvil. */
  function clang() {
    if (muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    const length = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  }

  return {
    /** Flip the mute; returns the new muted state. */
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    /** Warm the context up on a gesture, so later sounds play at once. */
    unlock() {
      ensure();
    },
    tick() {
      tone(660, 0.06, 'triangle', 0.12);
    },
    remove() {
      tone(330, 0.06, 'triangle', 0.08);
    },
    forge() {
      clang();
      tone(523, 0.18, 'triangle', 0.2);
      tone(659, 0.18, 'triangle', 0.2, 0.09);
      tone(784, 0.3, 'triangle', 0.22, 0.18);
    },
    wrong() {
      tone(196, 0.25, 'sawtooth', 0.12);
      tone(147, 0.3, 'sawtooth', 0.1, 0.08);
    },
    roundEnd() {
      tone(392, 0.15, 'triangle', 0.18);
      tone(523, 0.15, 'triangle', 0.18, 0.12);
      tone(659, 0.15, 'triangle', 0.18, 0.24);
      tone(784, 0.35, 'triangle', 0.2, 0.36);
    },
  };
}
