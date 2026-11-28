// Turkey Run — all sound is synthesized with WebAudio, no audio files.
// One clear job: every gobble, thud, chime and sting the game plays.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.stepTimer = 0;
    this.musicTimer = 0;
    this.musicNote = 0;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context && this.context.state === 'suspended') {
      // Headless browsers (and some autoplay policies) reject the resume
      // promise; a rejected promise here must never break the game loop.
      try {
        const resumed = this.context.resume();
        if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
      } catch {
        // No audio is fine — the game plays silent instead of crashing.
      }
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type, volume, when = 0, slideTo = 0) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain);
    gain.connect(this.context.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  noise(seconds, volume, when = 0, lowpass = 1200) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + when;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.context.destination);
    source.start(start);
  }

  gobble() {
    // The turkey's proud "gobble-gobble": three quick falling blips.
    this.tone(420, 0.09, 'square', 0.10, 0, 260);
    this.tone(380, 0.09, 'square', 0.10, 0.11, 230);
    this.tone(330, 0.14, 'square', 0.12, 0.22, 180);
  }

  jump() {
    this.noise(0.12, 0.05, 0, 2600);
    this.tone(280, 0.16, 'sine', 0.12, 0, 620);
  }

  land() {
    this.noise(0.07, 0.08, 0, 500);
  }

  step() {
    this.noise(0.04, 0.035, 0, 700);
  }

  corn() {
    this.tone(880, 0.07, 'triangle', 0.12);
    this.tone(1318, 0.10, 'triangle', 0.12, 0.06);
  }

  feather() {
    [660, 880, 1108, 1479].forEach((freq, i) => this.tone(freq, 0.12, 'triangle', 0.11, i * 0.07));
  }

  pie() {
    [523, 659, 784, 1046].forEach((freq, i) => this.tone(freq, 0.14, 'sine', 0.12, i * 0.08));
  }

  hit() {
    this.noise(0.22, 0.22, 0, 900);
    this.tone(160, 0.28, 'sawtooth', 0.16, 0, 55);
  }

  dodge() {
    this.tone(520, 0.08, 'sine', 0.07, 0, 940);
  }

  sprintWarning() {
    this.tone(392, 0.12, 'square', 0.10);
    this.tone(392, 0.12, 'square', 0.10, 0.16);
    this.tone(523, 0.2, 'square', 0.11, 0.32);
  }

  // The telegraph sting: an oven warming up or a boss winding up.
  // Short, sharp, always before the danger — never after it.
  warn() {
    this.tone(880, 0.09, 'square', 0.10);
    this.tone(880, 0.09, 'square', 0.10, 0.12);
  }

  // The feather shield popping: a bright little chime.
  shieldPop() {
    this.tone(1318, 0.1, 'triangle', 0.12);
    this.tone(1760, 0.16, 'triangle', 0.11, 0.08);
  }

  // A boss goes down: a quick triumphant riff.
  bossDown() {
    [523, 659, 784, 1046].forEach((freq, i) => this.tone(freq, 0.16, 'triangle', 0.13, i * 0.09));
    this.noise(0.3, 0.06, 0.1, 2400);
  }

  hide() {
    this.noise(0.35, 0.08, 0, 900);
    this.tone(300, 0.3, 'sine', 0.06, 0, 180);
  }

  caught() {
    // A sad little descending sting: dinner is served.
    [392, 370, 349, 311].forEach((freq, i) => this.tone(freq, 0.32, 'sawtooth', 0.12, i * 0.22));
    this.noise(0.5, 0.10, 0.1, 600);
  }

  escaped() {
    // A triumphant little fanfare: the turkey lives to gobble another day.
    [523, 659, 784, 1046, 1318].forEach((freq, i) => this.tone(freq, 0.22, 'triangle', 0.13, i * 0.11));
    this.tone(1568, 0.5, 'triangle', 0.12, 0.58);
  }

  dash() {
    // A whoosh and a rising gobble: Tom suddenly remembers he can fly.
    this.noise(0.28, 0.16, 0, 2400);
    this.tone(300, 0.3, 'square', 0.10, 0, 880);
    this.tone(520, 0.12, 'square', 0.09, 0.05, 340);
    this.tone(460, 0.12, 'square', 0.09, 0.16, 300);
  }

  climax() {
    // A tense two-note alarm: the last 200 m have begun.
    this.tone(466, 0.16, 'square', 0.11);
    this.tone(622, 0.24, 'square', 0.11, 0.2);
    this.noise(0.3, 0.08, 0.1, 800);
  }

  click() {
    this.tone(700, 0.05, 'square', 0.07);
  }

  update(dt, running) {
    if (!this.context || this.muted) return;
    if (running) {
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.step();
        this.stepTimer = 0.24;
      }
      // A lazy banjo-ish pluck that walks up and down a little autumn scale.
      this.musicTimer -= dt;
      if (this.musicTimer <= 0) {
        const scale = [262, 294, 330, 392, 440, 392, 330, 294];
        const freq = scale[this.musicNote % scale.length];
        this.musicNote += 1;
        this.tone(freq, 0.22, 'triangle', 0.035);
        this.tone(freq / 2, 0.3, 'sine', 0.03);
        this.musicTimer = 0.34;
      }
    }
  }
}
