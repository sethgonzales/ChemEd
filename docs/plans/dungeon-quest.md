# Dungeon Quest — plan

Status: **phases 1–6 built** (17 Nov 2026): the engine, the look, the gate, map and home door, a question source for every simulation, and all eight chambers with their villains and rooms. A ninth, Gas Laws (from Balloon Riser, with the Pressure Djinn), joined on 20 Nov 2026. The Alchemist’s final chamber opens once every chosen chamber is cleared: two trials borrowed from them, then 8 HP of mixed questions labelled by topic. See Decisions

A step-by-step dungeon crawl that strings the simulations' quizzes together as levels. Each level is a chamber: a wall of story text sets up a problem, a few rooms each pose a challenge, and a chemistry boss waits at the end. The dungeon grows with the app: every new simulation adds its questions to the bank and its own chamber to the quest.

## A level

1. **Story wall**: a short scene in the pixel frame, told by the Guide ("The bridge over the acid moat only holds if the equation balances…"). One screen, with a Begin button. The story is fiction, but any real chemistry it states is cited like the rest of the app.
2. **Rooms** (2–3): each room is one challenge on the chamber's topic. Solving it opens the door to the next room. A wrong answer shows the Guide's hint and lets the student try again, with no hearts lost in rooms.
3. **Boss**: a pixel-art boss with an HP bar, and the student's hearts. Each right answer hits the boss and each wrong one costs a heart. Either way a new question follows, so a missed one can't be answered by ruling out choices. Questions get harder as the boss weakens, using the difficulty levels the banks already have (`REACTIONS` and `MOLECULES` both have `level`).
4. **Loot**: a treasure screen with the treasure sound, a star rating (hearts left) and the next door unsealed.

**Running out of hearts:** the hearts refill and the boss resets with fresh questions. Cleared rooms stay cleared, and the Guide says what went wrong.

## Challenges

There are two kinds, both from a shared question bank:

- **Interactive**: the real piece of a simulation, embedded in a room, for example the balancer with its scale, Predict's ion builder or the orbital boxes. Used for rooms, where a slower, richer challenge fits.
- **Quick**: multiple choice or a short typed answer, generated from the same cited data, for example "Which element is in group 17, period 3?" or "How do the particles of liquid benzene move?". Used for boss hits, so a fight keeps moving.

### The question bank

- Every simulation contributes a **question source** (`src/utils/quest-<topic>.ts`, listed in `src/utils/quest-sources.ts`), built from the data it already uses and cites. **No separate general chemistry bank:** questions come only from the simulations.
- A source generates questions from a seeded random generator, so tests are deterministic and retries get new questions.
- **Every question source covers both courses.** It says which of its levels or question types are General Chemistry and which are AP. The existing banks already have levels (`REACTIONS` and `MOLECULES` have `level`, and Chemical Reactions has AP tags), so each bank maps its levels onto the two courses, for example:
  - balancing levels 1–2 for General Chemistry, and 2–4 for AP
  - Predict's net ionic equations for AP only

  A test checks that every source asks something in each course.
- **Adding a simulation means adding its questions.** A test checks that every `ready` simulation in `SIMULATIONS` (except the Dungeon Quest's own door) has a question source and a chamber, so a new simulation can't ship without them. This rule goes in CLAUDE.md.

## The start screen

### Entering the dungeon: topics and course

Before the map, a short setup screen at the dungeon's gate asks two things. A general chemistry class partway through the year hasn't seen every topic, so the quest only covers what the class has.

1. **Topics**: a checklist of the chambers' topics, all ticked to start, with "All" and "None" shortcuts. Only the ticked topics get a chamber and a boss, and only their questions are asked. At least one topic must stay ticked.
2. **Course**: **General Chemistry** or **AP Chemistry**. It sets which questions each bank asks: the level range a boss's questions ramp through, and which question types appear at all.

**Remembering the setup:**
- It's saved in the browser and shown on the map ("4 topics · General Chemistry · Change"), so a student isn't asked again each visit.
- A teacher can share a setup as a link, for example `/dungeon-quest?topics=periodic,lewis,balancing&course=general`. The link opens the gate with the setup filled in, and the student just enters.

### The map

- A **dungeon map** of the chosen chambers' doors in topic order, joined by a path down to the final chamber's sealed gate. Each door shows its stars.
- **Any chosen level can be picked from the start.** The order is a suggested route, not a lock.
- **The final chamber** unseals once every chosen chamber is cleared (its gate joins the map in phase 6). The Alchemist asks questions from the chosen topics only, at the chosen course's level.
- **Teacher links** to one chamber still work: `/dungeon-quest?chamber=<id>&course=<course>` skips the gate and the map and opens that chamber's story wall. These are static query strings, so the app stays a static export.
- **Replays**: a cleared chamber can be played again with new questions. The best star score is kept **for each course**, so an AP student's stars don't fill in a general class's map, and the other way round.

## Chambers (in topic order; names and bosses to review)

A chamber takes **about 5 minutes**: a story wall of a few lines, 2 rooms and a boss with about 5 HP.

| # | Chamber | Rooms | Boss |
| --- | --- | --- | --- |
| 1 | Periodic Table | Element riddles, trend puzzles | The Element Sphinx |
| 2 | Electron Configurations | Fill the orbital boxes, write the notation | The Orbital Lich |
| 3 | Lewis Structures | Valence electrons, draw a molecule | The Bond Weaver |
| 4 | States of Matter | How particles move in each state, what a heating curve's flat and sloped parts mean (changed 3 Dec 2026, from recalling melting and boiling points) | The Frost Wyrm |
| 5 | Reaction Balancing | Balance the bridge, the door seal | The Unbalanced Golem |
| 6 | Chemical Reactions | Sort a reaction, predict the products | The Precipitate Slime |
| 7 | Gas Laws (from Balloon Riser, 20 Nov 2026) | A one-law calculation, a combined or ideal calculation | The Pressure Djinn |
| 8 | Titrations | Read the burette, pick the indicator | The Acid Hydra |
| 9 | Electrochemistry | Pick the anode, find E°cell | The Voltaic Wraith |
| ★ | Final chamber | — | The Alchemist (questions from every chamber) |

New simulations slot into the order where their topic falls.

## The look

**The dungeon is dark and spooky.** Inside the quest the Stage is close to black, lit only by the Guide's lamp and the torches:

- a warm pool of light around the Guide
- torches flickering on the walls
- slow fog along the floor
- stone and dripping ooze from the Dungeon theme

The dark comes from an overlay on the theme's own scale, so every theme still works, and the text stays readable on top of it. With reduced motion, the flicker, fog and drips hold still.

**The Guide is in the corner, in a hooded cape and holding a lamp.** It's a quest-only outfit, the way goggles are for the wet labs (the `cloak` option of `YourGuide`). On desktop it stays in the bottom-right corner as usual. On phones, the quest is the one page that shows the Guide: a small sprite beside the story text and hints, since it narrates the game.

**The villains are animated pixel art**, drawn like the Guide's sprite from pixel maps with their own palettes. Each one is made of its chemistry:

- **The Element Sphinx**: a stone sphinx with periodic-table tiles for scales
- **The Orbital Lich**: a skeleton circled by glowing s and p orbital lobes
- **The Bond Weaver**: a spider whose web is bonds and lone-pair dots
- **The Frost Wyrm**: an ice dragon that steams when hit
- **The Unbalanced Golem**: mismatched atom boulders, tipping like the balance-beam scale
- **The Precipitate Slime**: a clear ooze with solid clouding inside it
- **The Acid Hydra**: heads made of flasks, each in a different indicator colour
- **The Voltaic Wraith**: a ghost crackling between two electrodes
- **The Pressure Djinn**: a swirling gas spirit in a stoppered flask. It swells as it attacks and shrinks when hit. On defeat the stopper pops and it hisses away as vapour.
- **The Alchemist**: the final boss, wearing a bit of every other villain

**Every villain has the same frames:**

- **idle**: bobbing, breathing or flickering
- **attack**: when the student answers wrong
- **hit**: a flash and a shake when the student answers right
- **defeat**: collapsing into a puff of its substance

The first villain and the Guide's new outfit get drawn and reviewed from screenshots before the rest, as with the door art.

## How it's built

- **Engine** in `src/utils/quest.ts`, pure and tested: the level state machine (story → rooms → boss → loot), hearts, boss HP, difficulty ramp, retries and generating questions from the seeded generator.
- **Progress** saved in the browser for now (cleared chambers, stars), behind a small interface so Firestore can replace it once student logins exist. Later it can feed the avatar builder's achievements.
- **Page** `/dungeon-quest`, with its own door on the home map. Components: `QuestMap` (chamber doors), `StoryWall`, `Room`, `BossFight`, `Loot`. They follow the shared design (`Container`, `Stage`, `Button`, one accent action).
- **Interactive rooms** reuse the simulations' components. Where a component is tied to its page, the reusable part gets extracted first.
- **Sounds and the Guide**: hits use the treasure sound, misses thunk, and the Guide narrates, hints and cheers through `useGuide`.
- **The quest outfit is a layer, not a redrawn Guide**, so every student's Guide can wear it. Every character sprite shares the Guide's grid: 20 × 30, with the face at the same rows and columns and the same frames (idle, blink, talk, walk). The outfit takes any such sprite and applies, in order:
  - the hood over the head rows, keeping the face's middle 12 columns
  - the goggles over the eye rows
  - the cloak over the body
  - the lantern in front
  - the sprite's own feet below

  A test runs the outfit on more than one sprite, so it can't quietly depend on the Guide's pixels. Since 3 Dec 2026 the student designs the Guide, so their own Guide narrates in the cloak.
- **Villain sprites** in `src/constants/villains/`, with pixel maps and named frames like the Guide's parts (`guide-parts.ts`), drawn by the shared `PixelArt` component.
- **Phones and accessibility**: tap-only, no timed questions, the boss's and hearts' state announced in a live region, and boss animations off with reduced motion.

## Phases (each test-first)

1. **Engine**: the state machine, hearts, boss HP and seeded questions, all in pure functions.
2. **The look**: the dark quest Stage, with lamp light, torches and fog. The Guide's hooded cape and lamp. The Unbalanced Golem's frames. Reviewed from screenshots before going further.
3. **First chamber, Reaction Balancing**: story, two balancer rooms, the Golem fight with quick balancing questions, loot and saved progress. Also the start screen with level picking, the chamber links and the page's door on the home map. Reaction Balancing goes first because its balancer is already self-contained, even though it's fifth in the topic order.
4. **Question sources for the other simulations**, plus the test that each `ready` simulation has one.
5. **The other chambers**, one at a time, each with its villain.
6. **The final chamber**: the Alchemist, mixing every bank.

## Not in scope (for now)

Logins and Firestore progress, avatars and unlocks, free movement around a map, timers, leaderboards and multiplayer.

## Decisions (17 Nov 2026)

1. **Movement:** room by room in a straight line (story → rooms → boss), moving on with a door button. No map to walk around.
2. **Challenges:** a mix. Real interactive pieces in rooms, quick generated questions for boss hits.
3. **Failure:** running out of hearts refills them and resets the boss with new questions. Cleared rooms stay cleared.
4. **Topics:** questions come only from the simulations. Each new simulation adds its questions to the bank.

5. **Path:** the chambers are levels in topic order, leading to a final boss. Students can pick any level from the start screen. The final chamber opens once every chosen chamber is cleared (see decision 12).
6. **Teacher links:** each chamber has its own link (e.g. `/dungeon-quest?chamber=balancing`) that opens straight to its story wall, so a teacher can send the class to one topic.
7. **Length:** about 5 minutes per chamber.
8. **Replays:** cleared chambers can be replayed with new questions for more stars. The best score is kept.
9. **Look:** dark and spooky, with animated chemistry villains and the Guide in a hooded cape with a lamp (see The look).
10. **Villains approved** (17 Nov 2026): Seth approved the first sketches of all nine villains ([gallery](https://claude.ai/artifact/1YeQUEDur3dWx4UB9YcSzd)). They're drawn on a 40 × 40 grid with an automatic dark outline. Defeat breaks each villain into its substance: gravel, bone dust, steam, loose atoms, yellow sludge, acid, sparks or smoke. Before a villain goes in the app, its chemistry gets cited, for example lead(II) iodide's yellow, and the direction electrons flow in a zinc–copper cell. The Golem's atom colours are art, so the app doesn't call them CPK (decided 17 Nov 2026).
11. **The Guide's quest outfit approved** (17 Nov 2026), [gallery](https://claude.ai/artifact/1YeQUEDur3dWx4UB9YcSzd): a deep hood that covers the hair and ears, goggles down over the eyes, and a cloak with a gold clasp, closed round the front except for a sliver of coat and flannel at the chest. It holds a flickering lantern in front of it in both hands, a little right of centre.
12. **Topics and course** (17 Nov 2026): entering the dungeon, students tick the topics their class has covered and choose General Chemistry or AP Chemistry. The ticked topics decide which chambers, bosses and questions appear, and the course decides how hard the questions are. The final boss asks about the chosen topics only, and stars are kept for each course.
13. **A new question after a miss** (17 Nov 2026): a wrong answer costs a heart and brings a new question at the same level, so the student can't work through the choices on one question.
14. **The question sources** (17 Nov 2026), each built from its simulation's data and functions, so an answer always matches what the simulation shows:

    | Simulation | General Chemistry | AP adds |
    | --- | --- | --- |
    | Periodic Table | find an element by group and period, atomic numbers, blocks | electronegativity |
    | Electron Configurations | configurations to krypton, valence and unpaired electrons | ions' configurations |
    | Lewis Structures | total valence electrons, central lone pairs, shared pairs | ions, resonance, octet exceptions |
    | States of Matter | water's phases, then every substance's phases and melting and boiling points | heat to melt or boil n mol |
    | Reaction Balancing | fill the coefficient, pick the balanced equation, count atoms | replacement and redox equations |
    | Chemical Reactions | reaction types, precipitates | net ionic equations |
    | Gas Laws | which law applies, which way a quantity goes, solve one law | combined and ideal laws with mixed units |
    | Titrations | the equivalence pH, indicators, concentration from a reading | pH halfway to equivalence (pKa) |
    | Electrochemistry | which metal is oxidized, which way electrons flow | E°cell |

