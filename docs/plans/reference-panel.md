# Reference panel: periodic table and cheat sheet

Easy access, from any page, to a periodic table and a general chemistry cheat sheet, built from Seth's Accelerated Chemistry packet ([`docs/reference/acc-chem-pt-and-equation-packet-2022-23.pdf`](../reference/acc-chem-pt-and-equation-packet-2022-23.pdf), 2022–23). Page 6, the blank Mole Road Map, is left out.

## How it works in the app

- A **Reference** button in the header, beside the theme, font and sound buttons, on every page. It opens a panel over the page (a drawer on desktop, full screen on a phone) without leaving the simulation, and closes with Esc or its close button.
- `Tabs` inside: **Periodic Table** and **Cheat Sheet**.
  - Periodic Table: a compact, read-only version of the Periodic Table simulation's table (reuse its components and `src/constants/elements.ts`), with tap-for-details.
  - Cheat Sheet: the sections below, each collapsible, with search.
- Each simulation can open the panel at the section it needs (Tug of Bonds → electronegativity, Titrations → acids and bases, Balloon Riser → gas laws).
- Always available, games and quizzes included (Seth, 3 Dec 2026).

## The packet, broken down

Each section is pulled from data ChemEd already cites where it can. **The packet itself isn't a source**: every value is checked against IUPAC, NIST, CRC or OpenStax and cited in `src/constants/sources.ts` before it goes in, as for the rest of the app.

| Packet section (page)                             | What it holds                                                           | In ChemEd now                                                      | Still needed                                                                                                                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Periodic table (1)                                | Symbol, name, number, average atomic mass, IUPAC and CAS group numbers  | `elements.ts` (IUPAC 2024 masses, cited)                           | CAS group labels (IA–VIIIA), if wanted                                                                                                                            |
| Units and symbols (2)                             | L, mL, m, cm, km, g, mol, J, kJ                                         | —                                                                  | Simple list                                                                                                                                                       |
| Subatomic particles (2)                           | Mass in kg and amu, charge                                              | —                                                                  | Values from CODATA (NIST)                                                                                                                                         |
| Zeff, mass number (2)                             | Two word equations                                                      | —                                                                  | Formula cards                                                                                                                                                     |
| Aufbau diagram (2)                                | Orbital filling order, 1s to 7p                                         | Electron Configurations' orbital diagram                           | Reuse it                                                                                                                                                          |
| Atomic and ionic radii (2)                        | Atomic radius and ionic radius with charge, per element                 | Covalent radii (Cordero 2008) only                                 | Ionic radii: a cited data set (REVIEW: source not chosen yet)                                                                                                     |
| Electronegativity and first ionization energy (2) | Per element                                                             | Pauling EN (cited)                                                 | First ionization energies: a cited data set (REVIEW: the NIST Atomic Spectra Database, already cited for configurations as `nistAsd`, may list them; not checked) |
| Polyatomic ions (3)                               | −1, −2, −3 and +1 ions with names                                       | `ions.ts` (some charges, OpenStax)                                 | The full list with names, cited                                                                                                                                   |
| Covalent prefixes, Roman numerals (3)             | mono- to deca-; I to X                                                  | —                                                                  | Naming conventions, cited (REVIEW: source not chosen yet)                                                                                                         |
| States and diatomic elements (3)                  | (s) (l) (g) (aq); H₂ N₂ F₂ O₂ I₂ Cl₂ Br₂                                | Used in Chemical Reactions                                         | Cited list                                                                                                                                                        |
| Activity series (3)                               | Li to Ag, with H, and which metals replace H from water or acids        | —                                                                  | A cited series (OpenStax)                                                                                                                                         |
| Reaction types (3)                                | Synthesis, decomposition, single and double replacement, combustion     | Chemical Reactions' Explore tab                                    | Reuse                                                                                                                                                             |
| Molarity (3)                                      | M = mol solute / L solution                                             | Titrations                                                         | Formula card                                                                                                                                                      |
| VSEPR geometries (4)                              | 2–6 electron domains by bonded atoms, with angles                       | —                                                                  | Shared with the planned Molecular Geometry sim                                                                                                                    |
| Stoichiometry and the mole (4)                    | Unit conversions, molar mass, density, % yield, % error, RICE, Avogadro | —                                                                  | Avogadro's number and conversions from SI/CODATA                                                                                                                  |
| Gases (4)                                         | PV = nRT, R, units, STP, K = °C + 273, KE                               | `physical.ts` (CODATA R, atm, 273.15 K)                            | Formula cards; R in L·atm/(mol·K)                                                                                                                                 |
| Solubility rules (4–5)                            | Soluble and insoluble compounds, with exceptions                        | `solubility.ts` (OpenStax)                                         | Compare rules, cite any additions                                                                                                                                 |
| Thermochemistry (5)                               | q = mcΔT, ΔG = ΔH − TΔS, c of water                                     | States of Matter's heating curve data                              | Formula cards; c of water cited                                                                                                                                   |
| Equilibrium, acids and bases (5)                  | Kc, Ka, Kb, Kw, pH and pOH, strong acids with Ka, strong bases          | `titrations.ts` (Kw cited), `solubility.ts` strong acids and bases | Strong acids' Ka values: a cited source or leave out                                                                                                              |

## To check against sources before building

Spotted while reading the packet; none of these is checked yet.

- REVIEW: the Kc expression on page 5 reads as reactants over products, the reverse of the usual form. Check against a source.
- REVIEW: "STP = 1.0 atm and 273 K" on page 4. Check against IUPAC's current definition, and decide which the app uses.
- REVIEW: solubility rule iii on page 5 says "Hg²⁺ᵀ", which looks like a typo, maybe for the mercury(I) ion. Check against the source.
- REVIEW: on page 3, potassium in the activity series is struck through by a table border, and the diatomic elements box overlaps "Aqueous (aq)". Layout only, not facts.
- Rounded values (R = 0.0821, 6.02 × 10²³, K = °C + 273): decide whether the cheat sheet shows the rounded classroom values, labelled as rounded, beside the exact ones the simulations use.

## Steps

1. The panel and the Periodic Table tab (reusing the existing table).
2. Cheat sheet sections already backed by cited data: reaction types, solubility, strong acids and bases, gas constants, electronegativity.
3. New cited data sets: ionization energies, ionic radii, polyatomic ion names, activity series, VSEPR.
4. Deep links from each simulation, and Dungeon Quest questions from the new data.
