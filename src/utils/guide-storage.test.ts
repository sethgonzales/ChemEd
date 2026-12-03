import { DEFAULT_LOOK, type GuideLook } from '~/utils/guide-look';
import { GUIDE_KEY, guideScript, loadGuide, saveGuide } from './guide-storage';

const look: GuideLook = {
  build: 'b2',
  face: 'round',
  skin: 's5',
  hair: 'curly',
  hairColor: 'auburn',
  eyes: 'hazel',
  facialHair: 'none',
  shirt: 'teal',
  coat: 'white',
  goggles: 'round',
};

beforeEach(() => localStorage.clear());

describe('the saved Guide', () => {
  it('is nothing on a first visit, so the student designs one', () => {
    expect(loadGuide()).toBeNull();
  });

  it('comes back as it was saved', () => {
    saveGuide(look);
    expect(loadGuide()).toEqual(look);
  });

  it('stores only the choices, in a small versioned record', () => {
    saveGuide(look);
    const saved = localStorage.getItem(GUIDE_KEY)!;
    expect(JSON.parse(saved)).toEqual({ v: 1, ...look });
    expect(saved.length).toBeLessThan(200);
  });

  it('keeps a Guide whose part has gone, with that part back to its default', () => {
    localStorage.setItem(
      GUIDE_KEY,
      JSON.stringify({ v: 1, ...look, hair: 'mohawk-2099' }),
    );
    expect(loadGuide()).toEqual({ ...look, hair: DEFAULT_LOOK.hair });
  });

  it('starts over when what was saved is broken or from an unknown version', () => {
    for (const bad of ['not json', '[]', '"hi"', JSON.stringify({ ...look })]) {
      localStorage.setItem(GUIDE_KEY, bad);
      expect(loadGuide()).toBeNull();
    }
    localStorage.setItem(GUIDE_KEY, JSON.stringify({ v: 2, ...look }));
    expect(loadGuide()).toBeNull();
  });

  it('starts over when storage is blocked, without breaking', () => {
    const get = jest
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('blocked');
      });
    const set = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('blocked');
      });
    expect(() => saveGuide(look)).not.toThrow();
    expect(loadGuide()).toBeNull();
    get.mockRestore();
    set.mockRestore();
  });
});

describe('guideScript, run before the first paint', () => {
  const run = () => {
    delete document.documentElement.dataset.guide;
    new Function(guideScript())();
    return document.documentElement.dataset.guide;
  };

  it('marks the page for a student with no Guide, so the app stays covered', () => {
    expect(run()).toBe('new');
  });

  it('leaves the page alone for a student with a Guide', () => {
    saveGuide(look);
    expect(run()).toBeUndefined();
  });

  it('agrees with loadGuide about what counts as saved', () => {
    for (const saved of ['not json', '[]', JSON.stringify({ v: 2, ...look })]) {
      localStorage.setItem(GUIDE_KEY, saved);
      expect(run()).toBe('new');
    }
  });

  it('runs even when storage is blocked', () => {
    const get = jest
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('blocked');
      });
    expect(run()).toBe('new');
    get.mockRestore();
  });
});
