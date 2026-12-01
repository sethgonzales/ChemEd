# Tug of Bonds — plan

Status: **draft** (1 Dec 2026). Working title; the name is still open.

A game where two pixel-art elements, each with a personality, play tug of war over a bond. The middle of the rope is the shared pair of electrons. Each element's arms are as big as its electronegativity, so where the pair ends up after **Go** shows the bond type: a draw is nonpolar covalent, a lean is polar covalent, and a steal is ionic. A second part takes the same idea to whole molecules, where several ropes pull on one central atom and the molecule's shape decides whether the pulls cancel.

It's a game, so it goes in `GAMES` (`src/constants/index.ts`), plays in its own scene with music and sound, and its `Container` takes `game`.

## The bros

A fixed roster of elements used to teach bonding, each drawn in pixel art with stick legs (they all skip leg day) and arms sized by their **Pauling electronegativity**, from `ELECTRONEGATIVITY` in `src/constants/electronegativity.ts` (already cited as `paulingEN`):

| Element | EN | Arms |
|---|---|---|
| K | 0.82 | barely there |
| Na | 0.93 | skinny |
| Li | 0.98 | skinny |
| Ca | 1.00 | skinny |
| Mg | 1.31 | thin |
| Al | 1.61 | thin |
| P | 2.19 | average |
| H | 2.20 | average |
| C | 2.55 | average |
| S | 2.58 | average |
| I | 2.66 | solid |
| Br | 2.96 | solid |
| N | 3.04 | strong |
| Cl | 3.16 | strong |
| O | 3.44 | huge |
| F | 3.98 | the biggest: the super chad |

- Arm width (in art pixels) is a function of EN, so a new element gets the right arms automatically.
- Noble gases have no Pauling value for He, Ne and Ar and don't bond: one of them is the **referee**.
- Each bro gets a personality and lines of their own (see Dialogue).

## A round

1. **Pick two bros.** They line up on either side of the rope, the pair of electrons in the middle.
2. **Predict.** Before Go, the student calls it: ionic, polar or nonpolar, and which way the pair moves. This is the learning loop; the animation is the reveal.
3. **Go.** A back and forth struggle, then the rope settles.
4. **Verdict.** The pair's final position, ΔEN on screen, the bond type, and whether the prediction was right. The winner is crowned **chad** and the loser **beta**; a draw is a draw.

## Where the rope ends up

All from ΔEN, the difference in Pauling electronegativity, as pure functions in `src/utils/` (tested by stepping the tug and asserting where the pair ends up):

- **Covalent**: the pair slides toward the stronger puller in proportion to ΔEN, so a bigger difference is a bigger lean. It stays on the rope.
- **Ionic** (past the cutoff): the stronger bro rips the rope away and walks off with the electrons.
- **Cutoffs**: a common textbook convention is ΔEN < 0.4 nonpolar, 0.4–1.7 polar, > 1.7 ionic; some books use 0.5 and 2.0. Pick one, **find and cite a source for it**, and say on screen that it's a convention, not a sharp line. Bonding is a continuum, which the rope shows well.
- **Near-draws are honest**: C–H (ΔEN 0.35) is nonpolar by the convention, but the pair twitches a hair toward carbon before the draw is called. Truly even pairs exist too: C–S (0.03) and P–H (0.01).

### Exceptions worth building in

- **H–F** (ΔEN 1.78): over the 1.7 line, but HF is a polar covalent molecule. Fluorine nearly steals the rope and then doesn't.
- **Al–Cl** (ΔEN 1.55): a metal and a nonmetal, but under the ionic line. To check and cite before it's used.
- **The "beta" wins too**: after Na loses its electron to F, Na⁺ is left with a full octet underneath. Both ions end up more stable, which is why ionic bonds form at all.

## Dialogue

- Bro talk: they call each other bro, gloat, sulk and hype each other up.
- Lines are data in `src/constants/` (by bond type and by bro), so they can be tuned without touching the game. Expect several rounds of rewriting.
- Mr. G (or the referee) adds the real chemistry after each round: ΔEN, the bond type and why.

## Part 2: molecular geometry and polarity

A central bro holds several ropes at once, one per bond, and lone pairs are bros with no rope who still shove the others apart (VSEPR repulsion), bending the shape.

- **CO₂**: two oxygens pull carbon in opposite directions. Each bond is polar, but nobody moves, so the molecule is nonpolar.
- **H₂O**: the hydrogens are bent to one side by oxygen's lone pairs, so the pulls don't cancel: a polar molecule.
- Electron geometry vs molecular geometry, from linear to octahedral.

This overlaps with the open **Molecular Geometry and Hybridization** item in `TODO.md`; decide whether they merge.

## Also needed

- A Dungeon Quest question source in `src/utils/quest-sources.ts`, with General Chemistry and AP levels (bond type from ΔEN, direction of polarity, molecular polarity in part 2).
- Phone: picking bros and Go by touch on a narrow screen; the tug fits without horizontal scroll.
- Keyboard and screen readers: every control named, and the verdict announced in text.
- Sources footer: Pauling EN, the cutoff convention, any exception cited.

## Open questions

- The name: Tug of Bonds or something else.
- Which cutoff convention to use (0.4/1.7 or 0.5/2.0).
- Roster size for the first version.
- Whether part 2 merges with the Molecular Geometry simulation.
