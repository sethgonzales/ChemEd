# Electron Configurations — plan

Status: **done** (12 Nov 2026): phases 1–7 built, see Decisions

Students see how electrons fill an atom's orbitals, then fill them in themselves. The page opens the sealed Electron Configurations door on the home map.

## How it works for students

Two modes, as `Tabs`:

### Explore

1. Pick any of the 118 elements on a **small periodic table**, coloured by block so students link s, p, d and f to where the element sits, or step through with **◀ Previous** and **Next ▶**. The table reuses the Periodic Table page's grid (`gridPosition`, arrow keys), shrunk to symbols only.
2. The **Stage** shows the **orbital diagram**: one box per orbital (1 for s, 3 for p, 5 for d, 7 for f), stacked by energy, lowest at the bottom, so the Aufbau order (1s, 2s, 2p, 3s, 3p, 4s, 3d, …) reads bottom to top. Electrons are arrows (↑ and ↓) in the accent colour, because they're matter.
3. Stepping to the next element **drops in the new electron**: it falls into its box, so students see Hund's rule (one per box before pairing) happen. With reduced motion it simply appears.
4. Readouts inside the Stage:
   - full notation: 1s² 2s² 2p⁶ 3s¹
   - noble-gas shorthand: [Ne] 3s¹
   - valence electrons, and the block (s, p, d, f), coloured like the Periodic Table
5. **Exceptions** (Cr, Cu, Mo, Ag, Au, …) get a short note: "Chromium is an exception: a half-filled 3d is more stable, so it's [Ar] 3d⁵ 4s¹, not 3d⁴ 4s²." The note shows the Aufbau prediction next to the real configuration (this replaced a planned "Show Aufbau prediction" switch, which added nothing for the other elements).
6. **Orbitals / Shells** view switch: the **Bohr shell view** draws the nucleus with electrons on rings by n (2, 8, 18, …), next to the same notation. New electrons drop onto their ring just as they do into boxes.

### Build (practice)

1. Pick any element on the same small periodic table as Explore, either before drawing or after: picking keeps the drawing, and Check asks for an element if none is picked. Exceptions like Cr and Cu are fair game; Check explains them. Rows grow as students draw (two empty subshells above the highest one used).
2. The diagram starts empty. **Tapping a box** cycles it: empty → ↑ → ↑↓ → empty. Boxes are buttons, so it works by keyboard too. Pairing too early (Hund) is still possible and gets explained; the cycle always pairs ↑ with ↓, so Pauli is taught in a tip instead.
3. Students also type the notation (e.g. `1s2 2s2 2p4`). It shows with superscripts as they type.
4. **Check** names the rule that's broken, on the box that breaks it:
   - **Count:** "Oxygen has 8 electrons; you've placed 7."
   - **Aufbau:** "3d is filling before 4s is full."
   - **Hund:** "In 2p, put one electron in each box before pairing."
   - **Notation:** "Your notation says 2p³, but the diagram has 2p⁴."
5. When it's right: the Guide cheers and the treasure sound plays. **Show answer** fills it in, as in Balancing.

## Engine — `src/utils/electron-configurations.ts` (pure, test-first)

- `SUBSHELL_ORDER`: built from the Madelung (n + l) rule rather than typed out, with a test that it starts 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p.
- `parseConfiguration('[Ar] 3d5 4s1')`: expands the shorthand into subshell counts. It also reads students' typing (`1s2 2s2`, with or without spaces or superscripts).
- `formatConfiguration(counts, { shorthand })`: full or noble-gas notation, with superscripts.
- `aufbauConfiguration(z)`: the configuration the filling rules predict. `isException(z)` compares it with our element data.
- `orbitalDiagram(counts)`: the arrows in each box, following Hund (parallel singles first, then pairs).
- `checkDiagram(target, boxes, typed)`: the list of problems above, each naming the subshell or box it's about.
- `ionConfiguration(z, charge)`: electrons leave the highest n first, so Fe²⁺ is [Ar] 3d⁶ and not [Ar] 3d⁴ 4s².
- `valenceElectrons(z)`.

Data: every element already has a ground-state `electronConfiguration` (including exceptions like Cr and Cu) in `src/constants/elements.ts`. A data test will check that each one has the right electron total and that every place it differs from `aufbauConfiguration` is a known exception. The Guide's tips for the page go in `src/constants/guide-tips.ts`.

## UI

- `Container` with the title and one line: "See how electrons fill an atom's orbitals, then fill them in yourself."
- `Tabs` (Explore, Build), then `Dropdown`s, then the `Stage` with the diagram and readouts, then one row of `Button`s (◀ Previous / Next ▶, or Check (main) / Show answer / Clear). In Explore, the mini periodic table is the picker.
- Phones: rows of boxes wrap. Elements up to Kr fit without wrapping at 390 px; f-block rows (7 boxes) wrap under their label. No sideways scroll.
- New components: `OrbitalDiagram` (boxes, arrows, drop-in animation, tools), `ShellDiagram` (Bohr rings) and `MiniPeriodicTable` (the picker). The Periodic Table page then uses the shared `formatConfiguration` instead of its own superscript formatter. The page stays a thin wrapper.

## Phases (each test-first)

1. **Engine** (done): order, parse, format, Aufbau prediction, exceptions, Hund diagram, ions, plus the data test over all 118 elements.
2. **Explore** (done): page shell, mini periodic table picker, `OrbitalDiagram` (read-only), readouts, Previous/Next, unseal the door.
3. **Drop-in animation** (done): on Next only, so picking from the table jumps straight there; reduced motion just shows it.
4. **Shell view** (done): `ShellDiagram` and Orbitals / Shells tabs above the diagram; the drawing fits its shells (at least four), so heavy atoms fill it too.
5. **Build** (done): pick on the periodic table (before or after drawing), tap-to-cycle boxes, typed notation, `checkDiagram` (count, Aufbau, Hund, subshell, notation), Check / Show answer / Clear.
6. **The Guide** (done): tips for Explore and Build; after Check it cheers (with the treasure sound), passes on the first problem, or asks which element it is; one nudge after a minute of drawing without checking.
7. **Ions** (done): a − / + charge control under the table (3− to 3+, never removing every electron, back to 0 on a new pick), checked against `ionConfiguration`; a the Guide tip explains why Fe²⁺ loses 4s first.

## Decisions (12 Nov 2026)

1. **Ions:** yes (Na⁺, Cl⁻, Fe²⁺, Cu²⁺, …). Levels were dropped (see 6), so ions will come from a charge control in Build.
2. **Picking elements:** a small periodic table, coloured by block, plus Previous/Next.
3. **Explore range:** the full table, all 118 elements; diagram rows wrap on phones.
4. **Bohr shell view:** yes, as a second view in Explore.
5. **Tap cycle** (changed after building): tools first let students break Pauli on purpose, but tapping a box through empty → ↑ → ↑↓ → empty is simpler. Hund mistakes are still possible and explained.
6. **No levels in Build** (changed after building): students pick any element on the periodic table, which doubles as their guide, before or after drawing.
