import { CHAMBER_IDS } from '~/constants/quest-chambers';
import { ALCHEMIST_ID } from '~/constants/quest-final';
import {
  THEMES,
  eventsBetween,
  fightVersion,
  finaleVersion,
  noteHz,
  parseVoice,
  themeFor,
  trackBeats,
  type Track,
} from './music';

// pitch classes, C = 0
const PC: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};
const pitchClass = (note: string) =>
  (PC[note[0]] + (note[1] === '#' ? 1 : 0) + 12) % 12;
const written = (notes: string) =>
  notes
    .trim()
    .split(/\s+/)
    .reduce((sum, n) => sum + Number(n.split(':')[1]), 0);
const tune = (t: Track) =>
  t.voices
    .filter((v) => v.instrument !== 'kick')
    .map((v) => v.notes)
    .join('|');

describe('notes', () => {
  it('turns note names into frequencies, A4 at 440 Hz', () => {
    expect(noteHz('A4')).toBeCloseTo(440);
    expect(noteHz('A3')).toBeCloseTo(220);
    expect(noteHz('C4')).toBeCloseTo(261.63, 1);
    expect(noteHz('G#4')).toBeCloseTo(415.3, 1);
  });

  it('reads a voice of notes and rests, each with its length in beats', () => {
    expect(parseVoice('A3:1 -:0.5 C#4:2')).toEqual([
      { note: 'A3', beat: 0, beats: 1 },
      { note: 'C#4', beat: 1.5, beats: 2 },
    ]);
  });
});

describe('the soundtrack', () => {
  it('has a theme for the gate and map, and one for every chamber and the Alchemist', () => {
    for (const id of ['dungeon', ...CHAMBER_IDS, ALCHEMIST_ID])
      expect(THEMES[id]).toBeDefined();
  });

  it('gives every place a tune of its own', () => {
    const tunes = Object.values(THEMES).map(tune);
    expect(new Set(tunes).size).toBe(tunes.length);
  });

  it('keeps the gate and map theme in the background: slow, soft, carried by the bass', () => {
    const gate = THEMES.dungeon;
    expect(gate.bpm).toBeLessThanOrEqual(72);
    // no buzzy square lead over the top
    expect(gate.voices.some((v) => v.instrument === 'lead')).toBe(false);
    const loudest = gate.voices.reduce((a, b) => (b.volume > a.volume ? b : a));
    expect(loudest.instrument).toBe('bass');
    // and quieter overall than a chamber's theme
    const total = (t: Track) => t.voices.reduce((sum, v) => sum + v.volume, 0);
    for (const id of CHAMBER_IDS)
      expect(total(gate)).toBeLessThan(total(THEMES[id]));
  });

  it('gives Balloon Riser a bouncy, carefree theme, for waiting on a flight', () => {
    const balloon = THEMES.balloon;
    // a major key, at an easy, lively walk
    expect(balloon.key.scale).toEqual([0, 2, 4, 5, 7, 9, 11]);
    expect(balloon.bpm).toBeGreaterThanOrEqual(100);
    expect(balloon.bpm).toBeLessThanOrEqual(126);
    // the bounce: a bass on every beat, chords off the beat between them
    const bass = parseVoice(
      balloon.voices.find((v) => v.instrument === 'bass')!.notes,
    );
    for (let beat = 0; beat < trackBeats(balloon); beat++)
      expect(bass.some((e) => e.beat === beat)).toBe(true);
    const offBeats = balloon.voices
      .filter((v) => v.instrument === 'pluck')
      .flatMap((v) => parseVoice(v.notes))
      .filter((e) => e.beat % 1 === 0.5);
    expect(offBeats.length).toBeGreaterThanOrEqual(trackBeats(balloon) / 2);
    // nothing dark: no slow organ pad holding it down
    expect(balloon.voices.some((v) => v.instrument === 'pad')).toBe(false);
  });

  describe('Tug of Bonds’ theme: a training-montage rock track', () => {
    const tug = THEMES.tug;
    const voice = (i: string) => tug.voices.find((v) => v.instrument === i)!;

    const played = (i: string) =>
      parseVoice(voice(i).notes).filter((e) => e.note !== '-');

    it('drives at a montage tempo, in a minor key', () => {
      expect(tug.bpm).toBeGreaterThanOrEqual(118);
      expect(tug.bpm).toBeLessThanOrEqual(132);
      expect(tug.key.scale[2]).toBe(3); // a minor third
    });

    it('lifts the minor key with major chords: i, flat VI, flat VII and III', () => {
      const roots = new Set(played('guitar').map((e) => e.note.slice(0, -1)));
      for (const r of ['A', 'F', 'G', 'C']) expect(roots.has(r)).toBe(true);
    });

    it('stabs chords with gaps between them, then drives straight eighths', () => {
      const notes = played('guitar');
      const half = trackBeats(tug) / 2;
      // a gap: a note that ends before the next one starts
      const gapAfter = (i: number) =>
        notes[i].beat + notes[i].beats < notes[i + 1].beat;
      const opening = notes.filter((e) => e.beat < half);
      expect(opening.some((_, i) => gapAfter(i))).toBe(true); // stabs
      const drive = notes.filter((e) => e.beat >= half);
      expect(drive.every((e) => e.beats === 0.5)).toBe(true);
      expect(drive.reduce((sum, e) => sum + e.beats, 0)).toBe(half); // no gaps
    });

    it('locks the bass to the guitar, an octave down', () => {
      const hz = (e: { note: string }) => noteHz(e.note);
      const guitar = played('guitar');
      const bass = played('bass');
      expect(bass).toHaveLength(guitar.length);
      bass.forEach((e, i) => {
        expect(e.beat).toBe(guitar[i].beat);
        expect(hz(guitar[i]) / hz(e)).toBeCloseTo(2);
      });
    });

    it('has no lead melody, which on a square wave sounds more East than arena', () => {
      expect(tug.voices.some((v) => v.instrument === 'lead')).toBe(false);
    });

    it('keeps a straight rock backbeat: kick on one and three, snare on two and four', () => {
      const beats = (i: string) => played(i).map((e) => e.beat);
      const bars = trackBeats(tug) / 4;
      expect(beats('kick')).toHaveLength(2 * bars); // nothing bouncing between
      for (let bar = 0; bar < trackBeats(tug); bar += 4) {
        expect(beats('kick')).toEqual(expect.arrayContaining([bar, bar + 2]));
        expect(beats('snare')).toEqual(
          expect.arrayContaining([bar + 1, bar + 3]),
        );
        expect(beats('snare')).not.toContain(bar);
      }
    });

    it('isn’t bouncy or sweet: no bells or plucks', () => {
      for (const i of ['bell', 'pluck', 'blip'])
        expect(tug.voices.some((v) => v.instrument === i)).toBe(false);
    });
  });

  it('falls back to the dungeon theme for a place without one', () => {
    expect(themeFor('nowhere')).toBe(THEMES.dungeon);
    expect(themeFor('states')).toBe(THEMES.states);
  });

  describe.each(Object.entries(THEMES))('%s', (_, track) => {
    it('loops with every voice in step', () => {
      for (const v of track.voices)
        expect(written(v.notes)).toBe(trackBeats(track));
    });

    it('stays in its key', () => {
      const scale = new Set(
        track.key.scale.map((i) => (pitchClass(track.key.tonic) + i) % 12),
      );
      for (const v of track.voices)
        for (const { note } of parseVoice(v.notes))
          expect(scale.has(pitchClass(note))).toBe(true);
    });

    it('stays quieter than the sound effects, so they cut through', () => {
      for (const v of track.voices) expect(v.volume).toBeLessThanOrEqual(0.1);
    });

    it('quickens into a fight, with a drum on every beat, keeping its tune', () => {
      const fight = fightVersion(track);
      expect(fight.bpm).toBeGreaterThanOrEqual(track.bpm * 1.25);
      expect(tune(fight)).toBe(tune(track));
      const kicks = fight.voices.filter((v) => v.instrument === 'kick');
      expect(kicks).toHaveLength(1);
      expect(parseVoice(kicks[0].notes)).toHaveLength(trackBeats(track));
      for (const v of fight.voices)
        expect(written(v.notes)).toBe(trackBeats(track));
    });
  });
});

describe('the soundtrack’s range', () => {
  const MELODY = ['lead', 'pluck', 'bell'];
  const pitches = (t: Track) =>
    t.voices
      .filter((v) => MELODY.includes(v.instrument))
      .flatMap((v) => parseVoice(v.notes))
      .filter((e) => e.note !== '-')
      .map((e) => noteHz(e.note));

  it.each(Object.entries(THEMES))(
    '%s keeps its tunes in the middle, not shrill',
    (_, track) => {
      const hz = pitches(track);
      if (!hz.length) return;
      const mean = hz.reduce((a, b) => a + b, 0) / hz.length;
      expect(mean).toBeLessThanOrEqual(440); // A4, on average
      expect(Math.max(...hz)).toBeLessThanOrEqual(660); // nothing over E5
    },
  );
});

describe('finaleVersion', () => {
  it('quickens the fight again for the boss’s last stand, the tune the same', () => {
    for (const track of Object.values(THEMES)) {
      const fight = fightVersion(track);
      const finale = finaleVersion(track);
      expect(finale.bpm).toBeGreaterThanOrEqual(fight.bpm * 1.1);
      expect(finale.voices).toEqual(fight.voices);
    }
  });
});

describe('the Slime’s theme', () => {
  const slime = THEMES.reactions;
  const loudest = (t: Track) =>
    [...t.voices].sort((a, b) => b.volume - a.volume)[0];

  it('is wet and heavy: a slap bass leads, louder than anything else', () => {
    expect(loudest(slime).instrument).toBe('slap');
    const bass = slime.voices
      .filter((v) => v.instrument === 'slap' || v.instrument === 'bass')
      .reduce((a, v) => a + v.volume, 0);
    const rest = slime.voices
      .filter((v) => v.instrument !== 'slap' && v.instrument !== 'bass')
      .reduce((a, v) => a + v.volume, 0);
    expect(bass).toBeGreaterThan(rest);
  });

  it('bubbles: a blip voice pops between the bass notes', () => {
    expect(slime.voices.some((v) => v.instrument === 'blip')).toBe(true);
  });
});

describe('eventsBetween', () => {
  const track = {
    voices: [
      { instrument: 'lead' as const, volume: 0.05, notes: 'A3:1 B3:1 C4:2' },
    ],
  };

  it('lists the notes starting in a window of beats', () => {
    expect(eventsBetween(track, 0, 2).map((e) => [e.note, e.beat])).toEqual([
      ['A3', 0],
      ['B3', 1],
    ]);
  });

  it('carries on round the loop', () => {
    expect(eventsBetween(track, 3, 6).map((e) => [e.note, e.beat])).toEqual([
      ['A3', 4],
      ['B3', 5],
    ]);
  });
});
