# Mr. G, kept for the record

Mr. G was ChemEd's first Guide: a fixed 8-bit likeness of Seth with an oval face, light stubble, goggles pushed up on his hair, a light blue lab coat and a red flannel shirt. On 3 Dec 2026 each student's own Guide took his place everywhere ([plan](../../plans/avatar-builder.md)). He's kept here in case he comes back.

![Mr. G's frames: idle, blink, talk, two walk frames, and goggles down](mr-g.svg)

- `mr-g-sprite.ts`: his pixel maps (20 × 30, the same grid and palette letters as the Guide's parts), palette and frames, and `spriteRows(frame, goggles)`.
- `mr-g.tsx`: the component that drew him in the corner, as it was when he was retired.

Neither is part of the app. To bring him back, move them into `src/` (the sprite into `src/constants/`, the component into `src/components/`) and point the imports back at `~/constants/mr-g-sprite`. A rider for the games would be `{ name: 'Mr. G', rows: (frame) => FRAMES[frame], palette: PALETTE }`.

This folder is the one place his name is allowed to stay: the rename's search skips it.
