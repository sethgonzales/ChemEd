# Pixel font

`pixelify-sans-*.woff` are Pixelify Sans by Stefie Justprince
(https://github.com/eifetx/Pixelify-Sans), under the SIL Open Font License 1.1
(`OFL.txt`), modified for ChemEd:

- Pixelify draws its 5 exactly like a capital S, so "25 °C" read as "2S °C".
  Our copy redraws the 5 with a flat top running the digit's full width, a
  straight left stem and the S's lower bowl.
- Pixelify draws its 7 as a wide 1 (a flag at the top left, a straight stem
  down the right), so 17 and 71 were hard to tell apart. Our copy redraws the
  7 with a flat top running the digit's full width, stepping down and left to
  a stem in the middle.
- Pixelify steps the ends of its T's bar down, so the T looks rounded on
  top. Our copy redraws the T with a flat bar running its full width over a
  stem in the middle.
- Pixelify's C is barely open on the right (an eighth of its height), so it
  read as an O. Our copy ends the C's arms a row in from the top and bottom,
  leaving the right side open for nearly a third of its height.
- Pixelify's H has a point rising from the middle of its bar. Our copy
  redraws the H with a straight bar between the stems.
- Pixelify's 2 is a backwards S, curling back up on the left, and so are its
  subscript and superscript 2s (H₂O, m²). Ours keep the top arc, then a thin
  staircase, like the z's diagonal, down to a flat base across the full
  width; the small ones are the same drawing on their own smaller grid.
- Pixelify's a is an o with a small tail. Ours has a flat top, a straight
  stem down the right and a small bowl at the bottom, open on the left
  between the bowl and the top, and takes the o's width.
- Pixelify's i has its dot almost on the stem (under half a row at weight
  700), so "milliliter" looked like all l's. Ours keeps the dot's top level
  with the l's and shortens the stem by a row, leaving two rows between
  them.
- Pixelify joins f with i or l (and ff, ffi, ffl) by default, into glyphs
  that read like an A ("finish" as "Anish") and skip our i. Our copy renames
  that 'liga' feature to a private tag no browser turns on, so the letters
  stay apart; its other features (fractions, localized forms) are untouched.
- Nothing else is changed.
- Built by `scripts/redraw-digits.mjs` from static instances at weights 400,
  500, 600 and 700 (Google Fonts' TTFs, or these WOFFs), since the variable
  font can't be edited glyph by glyph as easily. Rebuilding from these WOFFs
  gives the same files back, but the small 2s read their grid off their own
  glyphs, so changing how they're drawn needs Pixelify's originals as input
  (Google Fonts' TTFs, or these WOFFs from before the 2s were first redrawn,
  commit 5f86609).

The license has no Reserved Font Name, so the font keeps its name; this
note records the change, as the OFL asks.
