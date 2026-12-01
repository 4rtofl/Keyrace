import type { SoundSetting } from './hooks/usePreferences.ts';

export type Sfx = 'type' | 'miss' | 'countdown' | 'start' | 'finish' | 'result';
export type Track = 'menu' | 'race';

interface Note {
  freq: number;
  at: number;
  dur: number;
  peak: number;
  wave?: OscillatorType;
  slideTo?: number;
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

const jingle = (midis: number[], from: number, step: number, last: number): Note[] =>
  midis.map((midi, i) => ({
    freq: hz(midi),
    at: from + i * step,
    dur: i === midis.length - 1 ? last : step,
    peak: 0.3,
    wave: 'triangle'
  }));

const SFX: Record<Sfx, Note[]> = {
  type: [{ freq: 1500, slideTo: 900, at: 0, dur: 0.04, peak: 0.25, wave: 'triangle' }],
  miss: [{ freq: 180, slideTo: 90, at: 0, dur: 0.14, peak: 0.25, wave: 'sawtooth' }],
  countdown: [{ freq: hz(69), at: 0, dur: 0.18, peak: 0.25, wave: 'square' }],
  start: [{ freq: hz(81), at: 0, dur: 0.5, peak: 0.25, wave: 'square' }],
  finish: jingle([72, 76, 79, 84], 0, 0.08, 0.3),
  // The last finisher gets the result screen at once, so this waits for `finish` to end.
  result: jingle([67, 72, 76, 79, 76, 84], 0.6, 0.12, 0.6)
};

/** One entry per eighth note. 0 is a rest. */
interface Song {
  bpm: number;
  lead: number[];
  bass: number[];
  kick: boolean;
}

const SONGS: Record<Track, Song> = {
  menu: {
    bpm: 104,
    kick: false,
    // C - G - Am - F
    lead: [
      76, 0, 79, 0, 84, 79, 76, 0, 74, 0, 79, 0, 83, 79, 74, 0,
      72, 0, 76, 0, 81, 76, 72, 0, 77, 76, 74, 72, 74, 0, 79, 0
    ],
    bass: [
      48, 0, 55, 0, 48, 0, 55, 0, 43, 0, 50, 0, 43, 0, 50, 0,
      45, 0, 52, 0, 45, 0, 52, 0, 41, 0, 48, 0, 43, 0, 50, 0
    ]
  },
  race: {
    bpm: 148,
    kick: true,
    // Am - F - G - E
    lead: [
      69, 72, 76, 72, 81, 76, 72, 76, 65, 69, 72, 69, 77, 72, 69, 72,
      67, 71, 74, 71, 79, 74, 71, 74, 64, 68, 71, 68, 76, 71, 68, 71
    ],
    bass: [
      45, 45, 57, 45, 45, 45, 57, 45, 41, 41, 53, 41, 41, 41, 53, 41,
      43, 43, 55, 43, 43, 43, 55, 43, 40, 40, 52, 40, 40, 40, 52, 40
    ]
  }
};

function play(ctx: BaseAudioContext, out: AudioNode, note: Note, from: number) {
  const { freq, at, dur, peak, wave = 'sine', slideTo } = note;
  const start = from + at;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(peak, start + 0.005);
  env.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(env).connect(out);
  osc.start(start);
  osc.stop(start + dur);
}

/** Rendered once and looped by the audio thread, so a throttled background tab cannot stutter it. */
function renderLoop(song: Song, sampleRate: number): Promise<AudioBuffer> {
  const step = 30 / song.bpm;
  const offline = new OfflineAudioContext(
    1,
    Math.round(song.lead.length * step * sampleRate),
    sampleRate
  );
  song.lead.forEach((midi, i) => {
    const at = i * step;
    if (midi) {
      play(offline, offline.destination, { freq: hz(midi), at, dur: step, peak: 0.1, wave: 'square' }, 0);
    }
    if (song.bass[i]) {
      const bass = { freq: hz(song.bass[i]), at, dur: step, peak: 0.28, wave: 'triangle' as const };
      play(offline, offline.destination, bass, 0);
    }
    if (song.kick && i % 2 === 0) {
      play(offline, offline.destination, { freq: 150, slideTo: 40, at, dur: 0.12, peak: 0.35 }, 0);
    }
  });
  return offline.startRendering();
}

let ctx: AudioContext | null = null;
let bgmBus: GainNode;
let sfxBus: GainNode;
let levels = { bgm: 0, sfx: 0 };
let track: Track | null = 'menu';
let source: AudioBufferSourceNode | null = null;
const loops: Partial<Record<Track, Promise<AudioBuffer>>> = {};

async function startLoop(audio: AudioContext) {
  source?.stop();
  source = null;
  const wanted = track;
  if (!wanted) return;
  const buffer = await (loops[wanted] ??= renderLoop(SONGS[wanted], audio.sampleRate));
  // The track may have changed, or a later call may have started it, while rendering.
  if (wanted !== track || source) return;
  source = audio.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(bgmBus);
  source.start();
}

function applyLevels() {
  if (!ctx) return;
  bgmBus.gain.value = levels.bgm;
  sfxBus.gain.value = levels.sfx;
}

/** Browsers keep audio silent until the page has been clicked or typed on. */
function unlock() {
  if (!ctx) {
    ctx = new AudioContext();
    bgmBus = ctx.createGain();
    sfxBus = ctx.createGain();
    bgmBus.connect(ctx.destination);
    sfxBus.connect(ctx.destination);
    applyLevels();
    void startLoop(ctx);
  }
  void ctx.resume();
}

// pointerup, not pointerdown: a touch only counts as a user gesture once it lifts.
window.addEventListener('pointerup', unlock, true);
window.addEventListener('keydown', unlock, true);
// A browser that already allows this site to play starts without waiting for either.
unlock();

export function setSoundLevels(bgm: SoundSetting, sfx: SoundSetting) {
  levels = {
    bgm: bgm.on ? bgm.volume / 100 : 0,
    sfx: sfx.on ? sfx.volume / 100 : 0
  };
  applyLevels();
}

export function setTrack(next: Track | null) {
  if (next === track) return;
  track = next;
  if (ctx) void startLoop(ctx);
}

export function playSfx(name: Sfx) {
  // Notes scheduled while the context is suspended would all sound at once on resume.
  if (ctx?.state !== 'running') return;
  for (const note of SFX[name]) play(ctx, sfxBus, note, ctx.currentTime);
}
