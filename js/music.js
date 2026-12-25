// Original chiptune score for Constellation Key, synthesized with Web Audio.
//
// Melodies are one string per bar, one token per step:
//   a note name starts a note, "-" holds it, "." is a rest.
// Chords (one per bar) drive the bass and the arpeggio.

const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function midi(name) {
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(name);
  return SEMITONES[letter] + (sharp ? 1 : 0) + (Number(octave) + 1) * 12;
}

const hz = (note) => 440 * 2 ** ((note - 69) / 12);

const CHORDS = {
  C: [48, 52, 55],
  Dm: [50, 53, 57],
  D: [50, 54, 57],
  Em: [52, 55, 59],
  E: [52, 56, 59],
  F: [41, 45, 48],
  G: [43, 47, 50],
  Gm: [43, 46, 50],
  Am: [45, 48, 52],
  A: [45, 49, 52],
  Bb: [46, 50, 53],
  B: [47, 51, 54],
};

const SONGS = {
  // Rooms 1-4: a curious, bouncing walk.
  lantern: {
    step: 0.268,
    loop: true,
    lead: { wave: "square", gain: 0.034 },
    arp: { wave: "triangle", gain: 0.028, order: [0, 1, 2, 1], every: 1 },
    bass: { gain: 0.085, hits: [0, 3, 4, 6] },
    hat: [2, 6],
    chords: "Dm C G Dm Dm C Am Am F G Am Em F G Dm Dm",
    melody: [
      "D5 - . A4 D5 E5 F5 -",
      "E5 - C5 - . G4 C5 -",
      "B4 - . D5 G5 - F5 D5",
      "A4 - - - . . . .",
      "F5 - . D5 F5 G5 A5 -",
      "G5 - E5 - . C5 E5 -",
      "C5 - B4 C5 E5 - - -",
      ". . E5 D5 C5 B4 A4 -",
      "A4 - C5 - F5 - - E5",
      "D5 - B4 - G4 - . .",
      "A4 - C5 - E5 - - G5",
      "B4 - - - E5 - D5 -",
      "C5 - F5 - A5 - G5 F5",
      "G5 - D5 - B4 - D5 -",
      "F5 - E5 D5 A4 - D5 -",
      "D5 - - - . . . .",
    ],
  },
  // Rooms 5-8: a slow, eerie waltz.
  veils: {
    step: 0.3,
    loop: true,
    lead: { wave: "triangle", gain: 0.085 },
    arp: { wave: "sine", gain: 0.04, order: [0, 1, 2, 1, 2, 1], every: 1 },
    bass: { gain: 0.08, hits: [0] },
    hat: [],
    chords: "Em C Am B Em G Am B C D Em Em C Am B Em",
    melody: [
      "B4 - - - E5 -",
      "G5 - - F#5 E5 -",
      "C5 - - - E5 -",
      "D#5 - - - - -",
      "E5 - - - B4 -",
      "D5 - - B4 G4 -",
      "A4 - C5 - E5 -",
      "F#5 - - - D#5 -",
      "G5 - - - E5 -",
      "A5 - - F#5 D5 -",
      "G5 - F#5 - E5 -",
      "B4 - - - - -",
      "C5 - E5 - G5 -",
      "A5 - - G5 E5 -",
      "F#5 - - - D#5 -",
      "E5 - - - . .",
    ],
  },
  // Room 9 onwards: fast and tense.
  ascent: {
    step: 0.227,
    loop: true,
    lead: { wave: "square", gain: 0.034 },
    arp: { wave: "triangle", gain: 0.026, order: [0, 2, 1, 2], every: 1 },
    bass: { gain: 0.085, hits: [0, 2, 3, 4, 6, 7] },
    hat: [0, 2, 4, 6, 7],
    chords: "Am Am F E Am G F E Dm Am E Am Dm F E E",
    melody: [
      "A4 . A4 C5 E5 - C5 -",
      "D5 . C5 . A4 - . E4",
      "F4 . A4 C5 F5 - E5 C5",
      "B4 - - G#4 B4 - . .",
      "E5 . E5 . A5 - E5 C5",
      "D5 . B4 . G4 - B4 D5",
      "C5 . A4 . F5 - E5 D5",
      "E5 - - - G#4 - B4 -",
      "D5 - F5 - A5 - F5 D5",
      "C5 - E5 - A4 - . .",
      "B4 - D5 - G#5 - E5 D5",
      "C5 - - B4 A4 - . .",
      "F5 - D5 - A4 - D5 F5",
      "A5 - F5 - C5 - F5 A5",
      "G#5 - E5 - B4 - E5 G#5",
      "B5 - - - . . . .",
    ],
  },
  // The last room: slower, heavier, and in a minor key.
  eclipse: {
    step: 0.25,
    loop: true,
    lead: { wave: "square", gain: 0.036 },
    arp: { wave: "triangle", gain: 0.024, order: [0, 2, 1, 0, 2, 1], every: 1 },
    bass: { gain: 0.09, hits: [0, 3, 4, 7] },
    hat: [0, 2, 4, 6],
    chords: "Dm Dm Bb A Dm C Bb A Gm Dm A Dm Bb C A A",
    melody: [
      "D5 - - A4 F5 - E5 -",
      "D5 - C5 - A4 - - .",
      "F5 - D5 - A#4 - D5 F5",
      "E5 - - - C#5 - E5 -",
      "A5 - F5 - D5 - A4 -",
      "G5 - E5 - C5 - - .",
      "F5 - - D5 A#4 - D5 -",
      "E5 - C#5 - A4 - - .",
      "A#4 - D5 - G5 - - F5",
      "A5 - - F5 D5 - - .",
      "E5 - G5 - A5 - G5 E5",
      "F5 - D5 - A4 - D5 -",
      "A#4 - D5 - F5 - A5 -",
      "G5 - E5 - C5 - E5 G5",
      "A5 - - E5 C#5 - E5 -",
      "D5 - - - . . . .",
    ],
  },
  // Room cleared: played between rooms.
  clear: {
    step: 0.12,
    loop: false,
    lead: { wave: "square", gain: 0.045 },
    arp: { wave: "triangle", gain: 0.04, order: [0, 1, 2, 1], every: 1 },
    bass: { gain: 0.09, hits: [0] },
    hat: [],
    chords: "C G C C",
    melody: ["G4 C5 E5 .", "D5 G5 B5 .", "C6 - - E6", "- - - -"],
  },
  over: {
    step: 0.22,
    loop: false,
    lead: { wave: "triangle", gain: 0.1 },
    arp: { wave: "sine", gain: 0.035, order: [0, 1, 2, 1], every: 1 },
    bass: { gain: 0.08, hits: [0] },
    hat: [],
    chords: "Am E Am Am",
    melody: ["E5 - D5 -", "B4 - G#4 -", "A4 - - -", "- - - -"],
  },
  win: {
    step: 0.14,
    loop: false,
    lead: { wave: "square", gain: 0.045 },
    arp: { wave: "triangle", gain: 0.04, order: [0, 1, 2, 1], every: 1 },
    bass: { gain: 0.09, hits: [0, 4] },
    hat: [2, 6],
    chords: "C F G C",
    melody: [
      "C5 . C5 E5 G5 - E5 G5",
      "A5 - F5 - C6 - A5 -",
      "B5 - G5 - D6 - B5 -",
      "C6 - - - - - - -",
    ],
  },
};

const ROOM_THEMES = ["lantern", "veils", "ascent"];
export const roomTheme = (index, finale = false) =>
  finale ? "eclipse" : ROOM_THEMES[Math.min(ROOM_THEMES.length - 1, Math.floor(index / 4))];

// Flatten a song into { step -> [notes] } so the scheduler only has to look up.
function compile(song) {
  const chords = song.chords.split(" ");
  const bars = song.melody.map((bar) => bar.split(" "));
  const perBar = bars[0].length;
  const tokens = bars.flat();
  if (chords.length !== bars.length || bars.some((b) => b.length !== perBar)) {
    throw new Error("Music: every bar needs one chord and the same number of steps");
  }
  const steps = tokens.map((token, i) => {
    const chord = CHORDS[chords[Math.floor(i / perBar)]];
    const beat = i % perBar;
    const notes = [];
    if (token !== "-" && token !== ".") {
      let length = 1;
      while (tokens[i + length] === "-") length++;
      notes.push({ ...song.lead, freq: hz(midi(token)), dur: length * song.step * 0.92 });
    }
    if (beat % song.arp.every === 0) {
      const tone = chord[song.arp.order[beat % song.arp.order.length]] + 12;
      notes.push({ wave: song.arp.wave, gain: song.arp.gain, freq: hz(tone), dur: song.step * 0.8 });
    }
    const hit = song.bass.hits.indexOf(beat);
    if (hit >= 0) {
      const next = song.bass.hits[hit + 1] ?? perBar;
      notes.push({ wave: "triangle", gain: song.bass.gain, freq: hz(chord[0] - 12), dur: (next - beat) * song.step * 0.85 });
    }
    if (song.hat.includes(beat)) notes.push({ noise: true, gain: 0.012, dur: 0.04 });
    return notes;
  });
  return { steps, step: song.step, loop: song.loop };
}

const COMPILED = Object.fromEntries(Object.entries(SONGS).map(([name, song]) => [name, compile(song)]));

const LOOKAHEAD = 0.2;
const MUSIC_VOLUME = 1.8;

export class Music {
  constructor(ctx, output) {
    this.ctx = ctx;
    this.output = ctx.createGain();
    this.output.gain.value = MUSIC_VOLUME;
    this.output.connect(output);
    this.name = null;
    this.song = null;
    this.bus = null;
    this.index = 0;
    this.nextTime = 0;
    this.endTime = 0;
    this.noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    setInterval(() => this.schedule(), 40);
  }

  // Safe to call every frame: does nothing if the song is already current.
  play(name) {
    if (name === this.name) return;
    this.stop();
    if (!name) return;
    this.name = name;
    this.song = COMPILED[name];
    this.index = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.endTime = this.song.loop ? Infinity : this.nextTime + this.song.steps.length * this.song.step;
    this.bus = this.ctx.createGain();
    this.bus.connect(this.output);
    this.schedule();
  }

  stop() {
    if (this.bus) {
      const bus = this.bus;
      const t = this.ctx.currentTime;
      bus.gain.setValueAtTime(1, t);
      bus.gain.linearRampToValueAtTime(0, t + 0.05);
      setTimeout(() => bus.disconnect(), 200);
    }
    this.bus = null;
    this.song = null;
    this.name = null;
  }

  // True while a one-shot tune is still sounding.
  get jingleActive() {
    return Boolean(this.song) && !this.song.loop && this.ctx.state === "running" && this.ctx.currentTime < this.endTime;
  }

  schedule() {
    if (!this.song || this.ctx.state !== "running") return;
    while (this.nextTime < this.ctx.currentTime + LOOKAHEAD) {
      if (this.index >= this.song.steps.length) {
        if (!this.song.loop) return;
        this.index = 0;
      }
      for (const note of this.song.steps[this.index]) this.voice(note, this.nextTime);
      this.index++;
      this.nextTime += this.song.step;
    }
  }

  voice(note, at) {
    // If the timer ran late, start now rather than in the past.
    const t = Math.max(at, this.ctx.currentTime);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(note.gain, t + 0.008);
    env.gain.exponentialRampToValueAtTime(note.noise ? 0.0001 : note.gain * 0.35, t + note.dur);
    env.gain.linearRampToValueAtTime(0, t + note.dur + 0.03);
    env.connect(this.bus);
    let source;
    if (note.noise) {
      source = this.ctx.createBufferSource();
      source.buffer = this.noise;
    } else {
      source = this.ctx.createOscillator();
      source.type = note.wave;
      source.frequency.value = note.freq;
    }
    source.connect(env);
    source.start(t);
    source.stop(t + note.dur + 0.04);
    source.onended = () => env.disconnect();
  }
}
