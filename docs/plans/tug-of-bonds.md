# Tug of Bonds — plan

Status: **phase 1 built** (1 Dec 2026): the two-bro tug, with the Guide refereeing, the home door, its music and the Dungeon Quest question source. Part 2 (molecules) is still to plan in detail.

A game where two pixel-art elements, each with a personality, play tug of war over a bond. The middle of the rope is the shared pair of electrons. Each element's arms are as big as its electronegativity, so where the pair ends up after **Go** shows the bond type: a draw is nonpolar covalent, a lean is polar covalent, and a steal is ionic. A second part takes the same idea to whole molecules, where several ropes pull on one central atom and the molecule's shape decides whether the pulls cancel.

It's a game, so it's in `GAMES` (`src/constants/index.ts`), plays in its own scene with music (`tug` in `src/utils/music.ts`) and sound, and its `Container` takes `game`.

## The bros

A fixed roster (`BROS` in `src/constants/bros.ts`) of elements used to teach bonding, each drawn in pixel art (`src/utils/bro-sprite.ts`) as a round body with two short arms drawn at four times the body's pixel density from rounded shapes (shoulder, upper arm and bicep, a slight bend at the elbow, forearm, fist), both hands on the rope, as strong as their **Pauling electronegativity**, from `ELECTRONEGATIVITY` in `src/constants/electronegativity.ts` (cited as `paulingEN`), a body as big as their atom (single-bond covalent radius, Cordero et al. 2008, cited as `cordero`; mapped onto 9 to 17 px across, hydrogen to potassium, so the order is true but it's not to scale, and the page says so), and stick legs (they all skip leg day). Every bro stands on the same ground with their hands at one height, so the rope runs level. The tug happens on a beach (`src/components/tug-beach.tsx`), a place of its own like Balloon Riser's sky:

| Element | EN | Arms (art px) |
|---|---|---|
| K | 0.82 | 1 |
| Na | 0.93 | 1 |
| Li | 0.98 | 1 |
| Ca | 1.00 | 1 |
| Mg | 1.31 | 2 |
| Al | 1.61 | 2 |
| P | 2.19 | 3 |
| H | 2.20 | 3 |
| C | 2.55 | 4 |
| S | 2.58 | 4 |
| I | 2.66 | 4 |
| Br | 2.96 | 4 |
| N | 3.04 | 5 |
| Cl | 3.16 | 5 |
| O | 3.44 | 5 |
| F | 3.98 | 6, the only one |

- Arm width is worked out from EN (`armWidth`), so a new element gets the right arms automatically.
- **The Guide is the referee**, in a black and white striped shirt (`src/constants/referee-outfit.ts`), up on a lifeguard's chair on the middle line, like its part in Balloon Riser. It makes the calls; its corner tips stay off this page (`IN_GAME_PAGES`).
- Each bro gets lines of their own (see Dialogue). Personalities per bro are still to write.

## A round

1. **Pick two bros.** They line up on either side of the rope, the pair of electrons in the middle.
2. **Call it.** Before Go, the student calls the bond: nonpolar, polar or ionic. This is the learning loop; the animation is the reveal. (Calling which way the pair moves could come later.)
3. **Go.** A back and forth struggle, then the rope settles.
4. **Verdict.** The Guide gives ΔEN, the bond type, which way the pair went and whether the call was right. The winner wears a crown; a draw is a draw. Then the bros have their say: on wide screens in speech bubbles by them, the Guide's verdict in a column at the bottom right; on phones, under the scene.

## Where the rope ends up

All from ΔEN, the difference in Pauling electronegativity, as pure functions in `src/utils/tug-of-bonds.ts`, tested by stepping the tug:

- **Cutoffs**: OpenStax Chemistry 2e, Figure 7.8 (`openstaxBonds`): below 0.4 nonpolar covalent, 0.4 to 1.8 polar covalent, above 1.8 ionic. OpenStax calls the table "just a general guide, however, with many exceptions". The other figures seen (0.5 and 2.0 on Wikipedia's Chemical polarity page) have no citation there, so they weren't used.
- **Covalent**: the pair leans toward the stronger puller, more for a bigger ΔEN. The lean is a drawing choice, not a measured quantity: the nonpolar range is squeezed into a hair's lean so a bond the convention calls nonpolar reads as a draw, while the order of leans still follows ΔEN.
- **Ionic**: the rope snaps and vanishes; the pair ends up in the stronger bro's hands, wholly transferred, and the loser stumbles back. The Guide raises the flag on the winner's side (for any winner, ionic or polar).
- **Near-draws**: C–H (ΔEN 0.35) is nonpolar by the guide; the pair twitches a hair toward carbon. Truly even pairs: C–S (0.03) and P–H (0.01). (All from the cited Pauling values.)

### Where ΔEN alone misleads

**Only clean examples are offered** (`cleanPair`): each picker lists just the bros that make a clean match with the other side's, so the cases below can't be picked in the game (the Dungeon Quest questions use the same filter). The rules stay in the model in case that changes.

- **Two metals**: no tug; the Guide asks for a nonmetal on one side. (A game rule, so it states no fact about metallic bonding.)
- **A metal and a nonmetal under 1.8** (e.g. Na–H, Mg–I): OpenStax 7.2 says "bonding between a metal and a nonmetal is often ionic", with MnI₂ (ΔEN 1.0) as an ionic example. The game treats every metal with a nonmetal as ionic (OpenStax 2.6: "usually"), so the rope is stolen and only ionic is the right call; the Guide explains that ΔEN is under the line but it's a metal and a nonmetal. Aluminum chloride is the one exception kept (below).
- **Al–Cl** (ΔEN 1.55): OpenStax 2.6 says aluminum chloride, AlCl₃, "is not ionic", so polar is the only right call.
- **H–F** (ΔEN 1.78 with the CRC values): just under the 1.8 line, so it's polar, and fluorine nearly steals the rope. (OpenStax quotes HF at 1.9 from older values and calls it an exception; with our values it isn't one.)
- **The loser's ion**: OpenStax 7.1 (`openstaxIonic`): a main-group atom forming a cation "tends to lose all of its valence electrons, thus assuming the electronic structure of the noble gas that precedes it". That's what backs the "noble gas shell underneath" line. Nothing checked says the cation is "more stable" on its own, so the game doesn't say so.

## Dialogue

- Bro talk: they call each other bro, gloat, sulk and hype each other up.
- Lines are data in `src/constants/tug-lines.ts` (draws, polar, ionic, and fluorine's wins), so they can be tuned without touching the game. Expect several rounds of rewriting.
- A line that states a fact needs a source, like any other fact in the app; every line must be true of any bro who could say it.
- The Guide gives the chemistry after each round (`src/utils/tug-referee.ts`): ΔEN, the bond type and why.

## Part 2: molecular geometry and polarity

A central bro holds several ropes at once, one per bond, and lone pairs are bros with no rope who still shove the others apart (VSEPR repulsion), bending the shape. Examples to build around, **REVIEW: not yet checked against a source**:

- **CO₂**: two oxygens pull on carbon in opposite directions. Each bond is polar, but the pulls cancel, so the molecule is nonpolar.
- **H₂O**: bent by oxygen's lone pairs, so the pulls don't cancel: a polar molecule. (The app already cites water's H–O–H angle, 104.4776°, from NIST CCCBDB.)
- Electron geometry vs molecular geometry, from linear to octahedral.

Decided (1 Dec 2026): part 2 does not merge with the **Molecular Geometry and Hybridization** item in `TODO.md`. That stays its own simulation; this is a game mode of Tug of Bonds.

## Still to do

- Try it on a phone and in the browser, and tune the look (sprite size, rope, crowns).
- Tune the dialogue; give each bro a personality.
- A Dungeon Quest chamber and boss for these questions (the source, `src/utils/quest-tug.ts`, exists; it only asks about clear-cut bonds).
- Part 2.

## Open questions

- Roster size: is 16 right?
