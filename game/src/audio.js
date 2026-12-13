/** Small WebAudio synthesizer; every voice is generated locally and starts after a gesture. */
export function createAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let context = null;
  let master = null;
  let ambientStarted = false;
  let muted = false;
  let lastReel = 0;

  function ensureContext() {
    if (!AudioContextClass) return null;
    if (!context) {
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.24;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume();
    if (!ambientStarted) startAmbient();
    return context;
  }

  function tone(frequency, duration, type = 'sine', volume = 0.18, endFrequency = frequency) {
    if (!ensureContext() || muted) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), context.currentTime + duration);
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(); oscillator.stop(context.currentTime + duration + 0.02);
  }

  function startAmbient() {
    if (!context || ambientStarted) return;
    ambientStarted = true;
    const low = context.createOscillator();
    const lowGain = context.createGain();
    low.type = 'sine'; low.frequency.value = 74; lowGain.gain.value = 0.025;
    low.connect(lowGain).connect(master); low.start();
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i += 1) channel[i] = (Math.random() * 2 - 1) * 0.35;
    const water = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const waterGain = context.createGain();
    water.buffer = buffer; water.loop = true; filter.type = 'lowpass'; filter.frequency.value = 380;
    waterGain.gain.value = 0.06; water.connect(filter).connect(waterGain).connect(master); water.start();
  }

  function unlock() { ensureContext(); }
  function setMuted(value) {
    muted = value;
    if (master && context) master.gain.setTargetAtTime(muted ? 0 : 0.24, context.currentTime, 0.035);
  }
  function toggle() { setMuted(!muted); return !muted; }
  function play(name) {
    if (name === 'cast') tone(440, 0.42, 'triangle', 0.2, 110);
    else if (name === 'splash') tone(190, 0.25, 'sine', 0.12, 65);
    else if (name === 'nibble') tone(760, 0.09, 'sine', 0.1, 520);
    else if (name === 'bite') { tone(520, 0.38, 'triangle', 0.18, 1040); tone(780, 0.3, 'sine', 0.09, 390); }
    else if (name === 'reel') { const now = performance.now(); if (now - lastReel > 170) { lastReel = now; tone(410, 0.055, 'square', 0.045, 280); } }
    else if (name === 'creak') tone(120, 0.18, 'sawtooth', 0.055, 83);
    else if (name === 'catch') { tone(660, 0.48, 'sine', 0.14, 990); tone(880, 0.65, 'triangle', 0.1, 1320); }
    else if (name === 'coin') { tone(980, 0.13, 'sine', 0.12, 1440); tone(1480, 0.24, 'sine', 0.08, 1180); }
  }
  return { unlock, toggle, setMuted, play, isMuted: () => muted };
}
