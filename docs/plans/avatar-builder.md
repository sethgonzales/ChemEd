# The Guide: a character each student designs

Status: **built** (3 Dec 2026): steps 1–5 done

The first Guide, a fixed pixel-art likeness of Seth, is replaced everywhere by a Guide each student designs. It does everything the first Guide did: tips in the corner, refereeing Tug of Bonds, riding Balloon Riser's basket, leading the Dungeon Quest in a cloak. It's called **Guide** for now. Names come later, so everything is built for a name the student picks.

Everything here is a creative choice (art, wording, rules), so nothing needs a source. Open questions are marked **REVIEW**.

## Decisions (Seth, 3 Dec 2026)

1. **Neutral bodies:** builds, not boy/girl. Anything goes on any build.
2. **Choices, kept few:** only the options below, each mapped to art stored in the app.
3. **Nothing in the way** (changed by Seth, 3 Dec 2026; it was a design screen that couldn't be skipped): a first-time student gets a Guide made at random and goes straight into the app. The Guide's introduction says it can be changed, and the header has a button that opens the design screen.
4. **No name yet:** it's "Guide". But copy, data and code are written so a name can be added later, picked from a list or typed in.
5. **Only a Guide the student made is kept** (Seth, 3 Dec 2026): until they change it on the design screen, every visit brings a new Guide at random, and nothing is stored. A wiped browser starts over the same way. No codes, no accounts.
6. **No achievements:** they'd need more stored data than we want. Unlockable hats or coat colours could come back if logins ever do.
7. **The student's Guide replaces the first Guide entirely:** in the corner, in every game and in every line of copy. A code review checks that the first Guide's old name is nowhere left.
8. **Minimal storage:** the browser keeps only the student's choices (a handful of short ids). The app holds all the art and assembles the Guide from them.
9. **Eye colour and facial hair are choices too**, and hair and eye colours include a few fun ones. Every doc and code comment says "Guide" instead of the old name, not just the app.
10. **Face shape is a choice:** the current face plus round and pointed.

## What the student chooses

All parts are drawn on the first Guide's 20 × 30 grid with its palette letters, so every outfit that already exists still fits: the wet labs' goggles down, the quest's cloak and lantern, the referee's shirt and flag, the balloon's flight jacket.

| Choice          | Options                                                     | Colour slots it fills                                                      |
| --------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------- |
| Body type       | 3 builds                                                    | Outline `K`, legs `P`, shoes `F`                                           |
| Face shape      | 3 (classic, round, pointed)                                 | Outline `K`, skin `S`                                                      |
| Skin tone       | 8 human tones, plus purple, green and blue for fun          | `S`, `s` (shadow)                                                          |
| Hair            | 11 styles and bald, in 8 colours (6 natural, pink and blue) | `H`, `h`                                                                   |
| Eye colour      | 6 natural, plus violet, red and gold for fun                | `E`                                                                        |
| Facial hair     | None, stubble, mustache, goatee, full beard                 | `b`, in a shade of the hair colour (not `H`, which the quest's hood hides) |
| Shirt colour    | 7 (pink added after review)                                 | `R`, `r` (the colours the first Guide's flannel used)                      |
| Lab coat colour | 6                                                           | `C`, `c`                                                                   |
| Goggles         | 3 kinds (classic, round, visor)                             | `G`, `g`, `L`; up on the head, down over the eyes in wet labs              |

- The eyes' shape, the brows and the mouth are drawn the same for everyone, in one friendly style, so the blink and talk frames work on every combination.
- Each combination is checked by tests: it fits the grid, the eyes show against every skin tone, and every outfit lays over it cleanly.

## What's stored

One small key in the browser, `chem.guide`:

```json
{
  "v": 1,
  "build": "b2",
  "face": "round",
  "skin": "s5",
  "hair": "curly",
  "hairColor": "auburn",
  "shirt": "teal",
  "coat": "white",
  "goggles": "round",
  "eyes": "hazel",
  "facialHair": "none"
}
```

- About 120 bytes. The art never goes in storage.
- `v` is a version, so the format can change later. A name slot gets added then.
- An id the app no longer has (a part removed in an update) falls back to that slot's default, so a saved Guide never breaks.
- Nothing saved, storage blocked, or a broken value: a Guide at random, for this visit only.
- `loadGuide` / `saveGuide` in `src/utils/guide-storage.ts`, the same pattern as `quest-storage.ts`.

## The design screen

- **On a first visit there's no screen:** the student gets a Guide at random and goes straight into the app. It isn't saved, so the next visit brings another, until the student makes one theirs with Let's go! A blocking screen would be a distraction for students trying to get to a simulation (Seth, 3 Dec 2026).
- **The Guide's introduction** (the first thing it says in a session) tells the student it can be changed: "Hi, I'm your Guide! Click my face at the top of the page to change how I look."
- **The header button** (the Guide's head, beside the theme, font and sound buttons) opens a **modal over the app**, on the student's Guide. Focus starts inside it, the page behind is `inert`, and Close or Esc closes it without saving. **Let's go!** saves the changes.
- **Random Guides come out balanced** (Seth, 3 Dec 2026): about half lean feminine and half masculine, though nothing names it. Facial hair is the strongest cue, so only a quarter of random Guides get any (a sixteenth each for stubble, mustache, goatee and full beard); every other choice is evenly spread.
- **Randomize** picks every choice at once, as often as the student likes, so they never have to pick and choose: Randomize until one looks good, then Let's go! (Seth, 3 Dec 2026).
- Laid out like a simulation:
  - A `Stage` with the Guide large, idling and blinking.
  - `Tabs` grouping the choices: Body, Face, Hair and Clothes.
  - Swatches and part thumbnails as radio buttons, with accessible names and arrow keys.
  - One row of `Button`s: Randomize, and Let's go! as the main action.
- Works on a phone: the Guide on top and the choices scrolling below, all inside the screen.

## From the first Guide to the student's

**In code:**

- The first Guide's sprite file (Seth's likeness) is replaced by the parts in `src/constants/guide-parts.ts` and deleted.
- Its component becomes `guide-sprite.tsx` and `your-guide.tsx`, its rider constant goes, and `Rider` takes the student's Guide (`guideRider`).
- A `useGuide()` context (in `GuideProvider`, which already exists for the tips) gives every component the Guide's look and name.

**In copy:**

- Every mention of the old name in the app becomes the Guide's name, through one helper (`guideName()`, "Guide" for now). Changing it later is one edit, or reading the name from storage.
- Lines are written to work with any name: "Guide raises the flag for Fluorine", not "Guide raises his flag".
- **No pronouns for the Guide**, since it can look like anyone. Today's copy uses "his" (the referee's flag, the goggles), and all of it gets reworded.
- Lines in the Guide's own voice (introducing itself by the old name) become "Hi, I'm your Guide!"

**Accessible names:** for example, the cloaked sprite is now "Your Guide, in a hooded cloak, carrying a lantern".

**The code review:** at the end, a search of `src/`, `docs/`, `CLAUDE.md`, `TODO.md` and `README` for the old name in every spelling (with or without the dot or space, and its constant and file names) must come back empty, except `docs/archive/mr-g/`, where his art is kept in case he comes back (Seth, 3 Dec 2026). Done 3 Dec 2026.

**Docs and comments too** (Seth, 3 Dec 2026): code comments, `docs/plans/`, `CLAUDE.md`, `TODO.md` and the README all say "the Guide" instead of the old name, and the search covers them all. The first Guide's own plan is renamed [`guide.md`](guide.md).

**Door art:** Balloon Riser's and Tug of Bonds' doors don't draw the first Guide. If any door art does, it gets redrawn without it, because a door's static art can't show each student's Guide.

## Tests

- A first visit is tested with storage cleared: a Guide is made at random but not saved, the next visit gets a new one, and the app stays usable.
- `composeGuide(choices, frame)` is pure and is tested on its own.

## Steps

Each step is test-first, and each art step is reviewed from screenshots before going further.

1. **Art** (done, 3 Dec 2026). The 3 builds, the skin tones, 2 hair styles, the eye colours, 2 kinds of facial hair, shirt and coat colours and the 3 goggles, with blink, talk and walk. Seth reviews screenshots, in the corner and in each outfit (cloak, referee, flight jacket, wet-lab goggles), before the rest is drawn.
2. **The Guide as data** (done, 3 Dec 2026): the parts, `composeGuide`, `loadGuide` / `saveGuide` and `useGuide()`.
3. **The design screen** and the header button (done, 3 Dec 2026), then made non-blocking: a random Guide on the first visit, and an introduction that says it can be changed.
4. **The student's Guide takes the first Guide's place in the art** (done, 3 Dec 2026): the corner, Tug of Bonds' referee, Balloon Riser's basket and radio, the quest's cloak, the wet labs.
5. **The rename** (done, 3 Dec 2026): copy, accessible names, identifiers and file names, pronouns reworded, then the code review.
6. ~~**The other 6 hair styles**~~: drawn early, in step 1 (all 8 styles and bald, and all 4 kinds of facial hair), and a medium style added after review (Seth, 3 Dec 2026). Space buns and braids added for more feminine choices (Seth, 3 Dec 2026).

After each step: the TODO and the ChemEd guide brought up to date, then commit and deploy. Steps 4 and 5 should ship together, so the live site never shows a Guide in the art while the copy still uses the old name.

## Later

- **Names:** picked from a list or typed in. Typed names would need a filter, as students will type anything. The stored format and `guideName()` are ready for either.
- Unlockable hats and coat colours, if achievements come back with logins.
