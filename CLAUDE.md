# ChemEd

Interactive chemistry simulations for students. Next.js 15 (pages router), React 19, TypeScript, Tailwind 4, Flowbite React.

## Commands

- `npm run dev` — dev server (`npm run dev -- -H 0.0.0.0` to open it from a phone on the same Wi-Fi)
- `npm test` — run the Jest suite once
- `npm run test:watch` — re-run tests on change
- `npm run lint` — ESLint
- `npx tsc --noEmit` — type check
- `npm run build` — production build, exported as static files to `out/`. It shares `.next/` with the dev server and breaks a running one (500s), so stop `npm run dev` first or restart it afterwards with a fresh `.next/`.
- `npm run deploy` — build and deploy `out/` to Firebase Hosting (project `chemed-app`, https://chemed-app.web.app). Same `.next/` caveat as `build`. The app must stay static: no API routes, `getServerSideProps` or image optimization. Never deploy to `chemed-6a31a`: that's the archived original ChemEd.
- Dev tools in the games (fly the right answer, solve a room…) are on while developing. To have them on the deployed site, build with `NEXT_PUBLIC_DEV_TOOLS=true` (e.g. `NEXT_PUBLIC_DEV_TOOLS=true npm run deploy`); a plain `npm run deploy` turns them off again. It's baked in at build time (`src/utils/dev-tools.ts`).
- Firestore (`chemed-app`, nam5) rules live in `firestore.rules`, locked until logins exist; deploy them with `firebase deploy --only firestore:rules`.

## Test-driven development (required for every feature and bug fix)

Follow red → green → refactor. No implementation code is written before a failing test exists for it.

1. **Red** — Write a test that describes the new behavior. Run it and confirm it fails for the expected reason (not a typo or import error). Show the failing output.
2. **Green** — Write the minimum implementation that makes the test pass. Run the suite and confirm it passes.
3. **Refactor** — Clean up while keeping the suite green. Re-run tests after every refactor.
4. Before calling work done, run `npm test`, `npm run lint` and `npx tsc --noEmit`, and report the results honestly.

## The ChemEd guide

The guide (`docs/guide/`, a PDF) covers every feature of ChemEd: every page and game, all their controls, an answer key for every question, and all the text in the app. **Before every commit, push or deploy, review the guide against the change and bring it up to date**, so it never falls behind the app. Say in your reply what you changed in it, or that it needed nothing.

Bug fixes start with a test that reproduces the bug.

### What to test and where

- Tests live next to the code they cover: `foo.ts` → `foo.test.ts`, `card.tsx` → `card.test.tsx`. **Exception:** page tests go in `src/__tests__/pages/`, because Next.js turns every file under `src/pages/` into a route and the build fails.
- Keep simulation logic (physics, chemistry rules, data lookups) in pure functions under `src/utils/` so it can be tested without a browser. Pages and components should be thin wrappers that render state and wire up input.
- Test simulation behavior by stepping the model and asserting on observable outcomes (e.g. "a gas fills the container", "hotter particles move faster"), not on internal constants.
- Physics uses randomness; assert on averages over many particles and steps with sensible tolerances, or seed/mock `Math.random`, so tests aren't flaky.
- Components: use React Testing Library (`@testing-library/react`, `@testing-library/user-event`). Query by role, label or text the way a user would, not by class names.
- Canvas drawing isn't worth testing pixel by pixel; test the state that drives it.

## Coding guidelines

- **Reuse before writing.** Check `src/components/`, `src/utils/` and `src/constants/` for something that already does the job, and extend it rather than duplicating it. If two places need the same logic, extract it.
- **Succinct comments.** Explain _why_, or the science behind a formula, in a line or two. Don't narrate what the code obviously does.
- **Match the surrounding code**: naming, file layout, Tailwind usage, Prettier formatting (`.prettierrc`).
- Tunable simulation values are named constants at the top of their module, with units in a comment (e.g. `// px/s^2`).
- Use the `~/` import alias for `src/`.
- Keep changes scoped to the task; mention unrelated issues rather than fixing them silently.
- **Every fact must be checked and cited before it goes in the app.** Any real-world value or property (element data, constants, configurations, pKa, E°, phase data and so on) is checked against an authoritative source first: IUPAC, NIST, CRC or a peer-reviewed paper, or a Wikipedia page that cites one. Its source is added to `src/constants/sources.ts`, referenced next to the data, and listed in the page's Sources footer. Never add an uncited value, or an estimate that isn't labeled as one.
- **No guessing on facts.** Anything stated as fact (in the app, its copy and dialogue, the docs and plans, or your replies) comes from a source you actually checked, not from memory. If no source can be found, don't state it as fact: leave it out, or flag it for review in your reply (and with a `REVIEW:` note beside it in a plan or doc). Say plainly when something is unverified. Creative choices are fine and need no source (names, characters, dialogue, art, game rules, how a value is drawn on screen), as long as they don't present a claim as fact.
- **A new simulation adds its Dungeon Quest questions.** Give it a question source in `src/utils/quest-sources.ts`, built from the data the simulation already uses and cites, with levels for both General Chemistry and AP. A test fails until it has one.
- Every simulation must work on a phone: touch input, narrow screens, no horizontal page scroll.
- Accessibility: interactive elements need accessible names, and controls must work by keyboard.
- **American English** everywhere: app copy, code, comments and docs (color, center, liter, milliliter, meter, vapor, neighbor, gray, aluminum, oxidized, labeled). Titles and quotations from sources keep their published spelling.
- **The Guide** (the character each student designs) is always written with a capital G: in app copy, accessible names, code comments, docs and plans ("the Guide", "your Guide", "the Guide's goggles"). Identifiers and file names keep their usual casing (`guideName`, `GuideSprite`, `guide-look.ts`). It has no pronouns, since it can look like anyone: name it, or reword.

## Design

Every simulation follows the same structure (see `docs/plans/design-cohesion.md`):

1. `Container` with the title and a one-line `description`.
2. Controls: `Tabs` for modes, `Dropdown` for pickers.
3. A `Stage` holding the main visual, with its readouts and status inside it.
4. One row of `Button`s, with at most one accent ("main") action.
5. `Setting` checkboxes last.

Color roles (theme scale only, so every theme works):

- Stage background `primary-600`; controls `primary-700` (hover `primary-800`).
- Accent `secondary-500` / `text-secondary`: matter (particles, molecule chips) and the selected tab, tool or main action. Not for decoration.
- Correct: `green-300` text, `green-400` fills. Problems: `red-500/25` background, `red-100` text.
- White is only for drawing paper (Lewis), inside a Stage.

Reuse `Container`, `Tabs`, `Stage`, `Button`, `Dropdown`/`DropdownItem` and `Setting` rather than restyling raw elements.

### Games

Games (Dungeon Quest, the gas law balloon game) are a different format from the simulations:

- They're listed in `GAMES` (`src/constants/index.ts`), not `SIMULATIONS`, and shown first on the home page as short, wide doors, two to a row (three on wide screens). An unbuilt one gets a sealed door.
- Their `Container` takes `game`, so its header lines follow the stylized-text setting like the rest of the game.
- They play inside a full scene of their own (e.g. `QuestScene`), with music and sound, rather than the plain Stage layout above.

## Git

- Don't add `Co-Authored-By` trailers (or any other AI attribution lines) to commit messages.
