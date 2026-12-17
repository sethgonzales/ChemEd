# TODO

## Simulations

- [x] **Periodic Table**: the shared design, element details, block colors, arrow-key navigation
- [x] **States of Matter**: heat or cool and watch the particles, with a °C / K readout and a described, reduced-motion-friendly canvas
- [x] **Lewis Structures**: Draw and Quiz modes; toolbar builder with drag and drop; charge/δ marks and ion brackets; snapping and Clean Up; resonance forms with curved arrows ([plan](docs/plans/lewis-structures-next.md))
- [x] **Reaction Balancing** (split out of Chemical Reactions, 13 Nov 2026): practice levels, your own equation, Show answer, and a balance-beam scale that only levels when every element matches ([plan](docs/plans/reaction-balancing.md))
- [x] **Electron Configurations**: Explore (mini periodic table, orbital diagram with drop-in electrons, Bohr shell view, notation, exceptions) and Build (pick an element and charge, tap boxes to draw the diagram, type the notation, Check), with the Guide's tips, hints and cheers ([plan](docs/plans/electron-configurations.md))
- [x] **Titrations**: Lab (strong, weak and polyprotic acids and bases; three indicators; burette with drops, a stream and fading color swirls; a stirred flask; a burette close-up for reading the meniscus to 0.01 mL; live pH curve with equivalence and pKa markers) and Unknown (find a hidden concentration, with feedback on endpoint and calculation) ([plan](docs/plans/titrations.md))
- [x] **Chemical Reactions** (16 Nov 2026): Explore (particle pictures of the five types, with AP tags), Sort (classify dealt equations) and Predict (build the products of single and double replacements from ions, with states, graded with the net ionic equation and spectators), with the Guide's tips and cited sources ([plan](docs/plans/chemical-reactions.md))
- [ ] **Molecular Geometry and Hybridization**: build or pick a molecule, count its electron domains, and see its electron geometry and molecular geometry in 3D (VSEPR: linear to octahedral, with lone pairs bending the shape and squeezing bond angles). Predict the central atom's hybridization (sp, sp², sp³, sp³d, sp³d²) and model it: atomic orbitals mixing into hybrids, then overlapping into σ and π bonds. Could start from a Lewis structure drawn in Lewis Structures.
- [ ] **Tug of Bonds**: a game where pixel-art element bros, arms sized by their Pauling electronegativity, play tug of war over a bond's electron pair. Call it, hit Go, and the pair stays put (nonpolar), leans (polar) or gets stolen (ionic), with the Guide refereeing on its stand. Part 2 pulls several ropes on one central atom for molecular geometry and polarity ([plan](docs/plans/tug-of-bonds.md))
  - [x] Phase 1 (1 Dec 2026): the two-bro tug, OpenStax's ΔEN guide and its metal + nonmetal exceptions, crowns and lines, the Guide as referee, the home door, its theme, and its Dungeon Quest question source
  - [x] Ions (3 Dec 2026): after an ionic tug both bros blink, then settle as ions, charges shown (OpenStax 2.6) and resized by their ionic radius (Shannon 1976, via Wikipedia); the tug centerd on a taller beach; any bro on the left, the right picker kept to clean matches
  - [ ] Tune the dialogue and give each bro a personality; a Dungeon Quest chamber; part 2
- [ ] **Ore mining game**: dig down through a 2D cross-section of the Earth's layers with your sprite, finding ores at the depths and settings where they really occur. Each ore you collect earns coins relative to its worth, and a card pops up saying what it's made of, where it's found, what it's used for, and other facts.
- [x] **Balloon Riser** (20 Nov 2026; was the gas law balloon game; its sealed door is on the home page, `GAMES` in `src/constants/index.ts`): the Guide flies a sealed gas balloon platform to platform. At each platform it sets the goal, the student reads the instruments (temperature, pressure, volume, height are measurements on the map, not given in the prompt), types a real gas law calculation, and the balloon flies on their answer. Boyle's, Charles's, Gay-Lussac's, Avogadro's, combined and ideal gas laws, with Dalton's law and real gases as AP extras (Graham's law taken out, 20 Nov 2026), and a Dungeon Quest chamber for the gas laws, guarded by the Pressure Djinn ([plan](docs/plans/balloon-riser.md))
- [x] **Dungeon quest game** (17 Nov 2026): a step-by-step dungeon crawl that strings the quizzes together as levels. Each level opens with a wall of story text setting up a chemistry problem to solve or something to rescue. Each ends with a chemistry-themed boss, beaten by answering questions from the simulations' question bank, which grows with each new simulation ([plan](docs/plans/dungeon-quest.md))
- [x] **Electrochemistry** (16 Nov 2026): Voltaic (mix-and-match half-cells, Connect, voltmeter and bulb, electrodes thinning and plating, the Nernst equation worked, E° table, Predict mode with the Guide) with a particle lens on each electrode and the salt bridge, and Electrolytic (water, copper plating, molten NaCl, cited minimum voltages, Faraday's law worked) ([plan](docs/plans/electrochemistry.md))

## Improvements

- [ ] **Reference panel: periodic table and cheat sheet**, a header button on every page that opens a periodic table and a general chemistry cheat sheet without leaving the simulation. Built from my Accelerated Chemistry packet (`docs/reference/`, leaving out page 6's Mole Road Map), with every value checked and cited like the rest of the app ([plan](docs/plans/reference-panel.md))

- [ ] **Structured working boxes for stoichiometry**: find a package (or build one) so the plain-text Working boxes accept shorthand that turns into blocks. For example, typing `()-()` makes a dimensional-analysis fraction with a top and a bottom to fill in, so a student can chain conversion factors (g → mol → mol → g) rather than writing them as plain text. Used by `Working` in `src/components/calc-pad.tsx` (Balloon Riser, the Gas Laws rooms) and any later stoichiometry practice.
- [x] **Volume button the same height as the other header buttons** (20 Nov 2026): it sat 38px tall beside the 42px theme and font buttons, as its wrapper didn't let it stretch to the header row.
- [x] **A header that gives the page back** (18 Nov 2026): inside a simulation the header is one slim row (symbol-only tiles beside the theme, font and sound buttons); on the home page it starts full size and shrinks once you scroll, growing back at the top (`useCompactHeader`).
- [x] **Volume control in the header** (18 Nov 2026): the sound button opens a panel with a volume slider and Mute, remembered in the browser. Every sound and the music pass through one volume node in `src/utils/sounds.ts`.
- [x] Periodic Table: more color modes (metal/nonmetal, electronegativity, atomic radius) and search
- [x] States of Matter: heating curve, choice of substance (water, benzene, mercury)
  - [x] Solid mercury's heat capacity at its melting point (NIST-JANAF, 28.485 J/(mol·K))
  - [x] Ethanol swapped for benzene (16 Nov 2026): no source gave solid ethanol's heat capacity near its melting point, so it had borrowed the liquid's. Benzene has a measured solid Cp of 118.4 J/(mol·K) at 273 K, just below its 5.49 °C melting point (NIST WebBook).
- [x] The Guide wears safety goggles over its eyes on wet-lab pages (Titrations, Electrochemistry, and any later ones), to model good lab safety (16 Nov 2026; add new labs to `WET_LABS` in `src/constants/guide-tips.ts`)
- [x] **Readable font option** (16 Nov 2026): the "A" button beside the theme picker swaps the dungeon pixel font for a plain one across the app (headings, buttons, tabs, chips), remembered in the browser and set before the first paint. The pixel font makes small sub- and superscripts (NO₃⁻, PO₄³⁻) hard to read.
  - [x] Covers every `Dropdown` too (button and menu).
  - [x] Per-dropdown override: `<Dropdown readable>` uses the plain font; first used for the state pickers in Chemical Reactions' Predict tab, where the pixel font turned "(aq)" into "{aq}" (16 Nov 2026).
- [x] **Sounds in the simulations** (16 Nov 2026): every button, tab, dropdown choice and checkbox gives the same quiet tick (`ClickSounds` in `_app`, opt out with `data-sound="none"`); picking an element or orbital box taps (`data-sound="tap"`, arrow keys too); a wrong answer thunks. One shared AudioContext, sounds spaced 40 ms apart, all under the mute button.
  - [x] Next: a tap when placing atoms, bonds and electrons in Lewis Structures; maybe a soft drip for burette drops (capped, as drops can be frequent).
- [x] Migrate `next lint` (deprecated) to the ESLint CLI
- [x] **Fact sweep and in-app citations** (13 Nov 2026): every value checked against IUPAC, NIST, Cordero et al. or the cited Wikipedia pages; fixes: 19 atomic masses to IUPAC 2024 abridged values (e.g. Zr 91.222, Ar 39.95), Tc [97], Sg [267], Hs [271], Cm electronegativity 1.3, NH₄⁺ pKa 9.25. Sources live in `src/constants/sources.ts` and show in each page’s Sources footer. Was: audit every real-world value the app states (element data, electronegativity, radii, substances, pKa and indicator ranges, E° values, molecule data, constants) and give each a source. Show the sources subtly on each page, e.g. a small "Sources" line at the bottom, so ChemEd models how to represent and cite data. Store a source with each data set in `src/constants/` so the citation can't drift from the value.

## Curriculum

- [x] **The ChemEd guide (PDF)** (10 Dec 2026; `npm run guide` writes `docs/guide/chemed-guide.pdf`): one app-wide guide to every feature and aspect of ChemEd, nothing left out, kept up to date with every change (see CLAUDE.md). It covers:
  - Every page, simulation and game, with all of its controls (buttons, tabs, dropdowns, settings, keyboard and touch input) and the header's theme, font and sound buttons.
  - An answer key for every question a student is asked, across the simulations, Dungeon Quest, Balloon Riser and Tug of Bonds.
  - All of the text used in the app for review: the Guide's tips, hints, cheers, briefings and verdicts, the quest's story walls, the bros' lines, and the page copy.
  - (Replaces the two review docs: everything the Guide says, and every problem a student solves.)
- [ ] **Map ChemEd to my scope and sequence**: go through every unit in my classroom's scope and sequence, with its content and standards, and compare it with what ChemEd covers. List the gaps (units, topics or standards with no simulation or practice), and turn them into ideas for new simulations, modes and other resources.

## Dungeon look ([plan](docs/plans/dungeon-theme.md))

- [x] Pixel heading font and `PixelFrame` on the shared components
- [x] Home map: chamber doors with their own colors, torchlight hover, sealed doors for unbuilt simulations
- [x] Pixel-art door illustrations
- [x] Dungeon color theme (the default), with readable text in every theme
- [x] Sounds: a mute button, a "treasure found" sound on successes, and no hover sounds
- [x] (16 Nov 2026) The **Dungeon** theme is the only one with header goo; the old purple Classic is now **Periwinkle**. Home page doors in rows of 4 on wide screens. One app pixel, 4px (`PIXEL` in `src/utils/pixel.ts`, `--pixel` in CSS): pixel art draws one art pixel per app pixel (the door drawings redrawn at 48 × 36 with twice the detail, Water's lone pairs now angled to show its tetrahedral shape; the Guide alone stays at its original 96px, off the grid, so it doesn’t crowd the page), and the 8-bit corners, control edges, focus rings and the doors' stone courses step in it. Door drawings sit centerd in their arches, with even gaps between rows and columns.

## Integrations and accounts

- [ ] **Set up Firebase** in the `chemed-app` project. Hosting is live at https://chem-ed.com and https://chemed-app.web.app (`npm run deploy`, a static export). Firestore exists (nam5) with locked rules; Auth is still to come. (`chemed-6a31a` is the archived original ChemEd: don't deploy there.)
  - [x] **Hosting**: static export (`output: 'export'`) served from `out/`
  - [ ] **Student logins** (Firebase Auth), with each student's progress saved (Firestore).
- [x] **Design your Guide** (3 Dec 2026): each visit brings a Guide at random (about half with a feminine lean, so few have facial hair), kept only once the student makes it theirs from the header (nothing blocks the way in), and it's the Guide everywhere: in the corner, the games and all copy. Choices: body type, face shape, skin tone (human tones plus a few fun ones), hair, shirt color, lab coat color and goggles, stored in the browser as a few short ids. Called "Guide" for now, built so it can be named later. No achievements for now ([plan](docs/plans/avatar-builder.md)).
- [ ] **About me and Contact** in a site footer: a short About section and a Contact button. Not decided yet.
  - A first draft of About, to rework: "I'm Seth, a former chemistry teacher in Portland, Oregon, who became a developer. I built ChemEd to make chemistry visual and fun: something you can see, poke at and play with, not just read about."
  - Contact as a form that keeps my email hidden. Options: a Google Form (simplest, replies in my Google account), or a ChemEd-styled form that sends through a form service such as Formspree.
- [ ] **Google Analytics** to track usage (GA4, loaded client-side so the site stays a static export).
- [ ] **[atom-animation](https://github.com/matt765/atom-animation)**: ⚠️ **blocked on permission.**
  - License: "Personal Use License" — use and study for personal/educational purposes only; **modification and redistribution are prohibited**. Forking it into ChemEd and deploying it would break that.
  - Next step: ask the author (Mateusz Wyrębek, @matt765) for permission or a more permissive license. Until then, only use it as inspiration and write our own code.

## Done

- [x] **The Guide, the in-app helper**: an 8-bit character (first a fixed likeness of Seth, now designed by each student) in the bottom corner on desktop, giving tips, hints and encouragement ([plan](docs/plans/guide.md))
- [x] **[Octet-Draw](https://github.com/SamChemMan/Octet-Draw)** as the reference for Lewis Structures. We wrote our own code rather than forking it, so no Apache-2.0 notices are needed; "Open in Octet Draw" was dropped.
- [x] Shared design across simulations: `Container`, `Stage`, `Tabs`, `Button`, `Dropdown`, `Setting` and the color roles in CLAUDE.md ([plan](docs/plans/design-cohesion.md))
- [x] Themed checkbox component (`Setting`)
- [x] Esc no longer exits simulations
- [x] Periodic Table data fixes: synthetic masses as `[266]`; La/Ac in group 3 with Lu/Lr in the f-block
- [x] Accessibility: arrow keys and `aria-pressed` on the Periodic Table, readable block colors, a described States of Matter canvas
- [x] Replace the default README
