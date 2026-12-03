// What the Guide says on each page. The first tip is its welcome; clicking the
// Guide cycles through the rest.

export const PAGE_TIPS: Record<string, string[]> = {
  '/': [
    "Pick a simulation to get started. I'll meet you there with tips.",
    'Not sure where to start? States of Matter is a good warm-up.',
    'Change the colours with the theme picker in the top-right corner.',
  ],
  '/periodic-table': [
    'Click any element to see its details, like atomic mass and electron configuration.',
    'The colours show each element’s block: s, p, d or f.',
    'Main-group elements in the same column have the same number of valence electrons, so they behave alike.',
  ],
  '/states-of-matter': [
    'Drag the temperature slider and watch the particles speed up or slow down.',
    'In a solid, particles vibrate in place. In a liquid, they slide past each other. In a gas, they fly apart.',
    'Watch the phase badge near the melting and boiling points. That’s where the phase changes.',
    'Temperature is shown in °C and in kelvin. At 0 K, absolute zero, the particles barely move.',
  ],
  '/lewis-structures': [
    "Pick a tool, then click the drawing. Your cursor shows what you'll place.",
    'Count the valence electrons first. The counter at the top tracks how many you’ve placed.',
    'Most atoms want 8 electrons around them. Hydrogen only wants 2.',
    'Press Check your work when you’re done, then hover over any flagged atom to see what’s wrong.',
    'Made a mistake? Ctrl+Z undoes it, and Ctrl+Y redoes it.',
    'Switch to Quiz to practise real molecules and get them graded.',
  ],
  '/electron-configurations': [
    'Explore any element on the table, then switch to Build and draw its orbital diagram yourself.',
    'In Explore, press Next to add electrons one at a time and watch the orbitals fill.',
    'In Build, tap a box once for ↑ and twice for ↑↓. Pick the element on the table before or after you draw.',
    'Electrons fill the lowest-energy orbitals first. That’s why 4s fills before 3d.',
    'Hund’s rule: in p, d and f, electrons take an empty box each before they pair up.',
    'Two electrons in one box always spin opposite ways, one ↑ and one ↓. That’s the Pauli principle.',
    'Making an ion? Positive ions lose electrons from the outermost shell first, so Fe²⁺ loses its 4s electrons before any 3d.',
    'Try Cr and Cu: they break the pattern, because half-full and full d subshells are extra stable.',
  ],
  '/reaction-balancing': [
    'Use + and − to change the coefficients, or type a number. Never change the formulas themselves.',
    'The seesaw tips toward the side with more atoms. Match every element and it levels out.',
    'Start with an element that’s in only one molecule on each side. Save H and O for last.',
    'Use the smallest whole numbers you can: 2 H₂ + O₂, not 4 H₂ + 2 O₂.',
    'Try Your own equation to balance any reaction you type in.',
  ],
  '/titrations': [
    'Add titrant a drop or a millilitre at a time, or hold Pour. Slow down near the colour change!',
    'The equivalence point is where moles of titrant equal moles of analyte. The curve is steepest there.',
    'Pick an indicator that changes colour inside the steep jump, or your endpoint will miss.',
    'Weak acids buffer: halfway to equivalence, pH = pKa. Turn on Mark equivalence points to see it.',
    'In Unknown: moles of titrant = M × L. At 1:1, divide by the flask’s 0.02500 L.',
    'Phosphoric acid gives up its protons one at a time. Look for two jumps.',
  ],
  '/electrochemistry': [
    'Pick a metal for each beaker, then press Connect. The metal with the lower E° becomes the anode.',
    'An Ox, Red Cat: oxidation happens at the anode, reduction at the cathode.',
    'No salt bridge, no current: ions must cross between the beakers, or charge builds up and stops the flow.',
    'A cell runs down as the cathode’s ions get used up. The Nernst equation shows Q rising and E falling.',
    'Tap an electrode or the salt bridge to zoom in on the atoms, ions and electrons.',
    'On the Electrolytic tab a power supply forces a reaction. Faraday’s law tells you how much it makes.',
  ],
  '/chemical-reactions': [
    'Read the pattern: A + B → AB is synthesis, AB → A + B is decomposition. Count the pieces on each side.',
    'In a single replacement, a metal only takes another’s place if it’s higher in the activity series.',
    'In a double replacement, look for a product that won’t dissolve: that’s the precipitate, written (s).',
    'An acid and a hydroxide base make water: H⁺ + OH⁻ → H₂O. That’s neutralization.',
    'Ions that look the same on both sides are spectators. Cross them out to get the net ionic equation.',
    'Build a formula by crossing the charges: Al³⁺ and SO₄²⁻ make Al₂(SO₄)₃.',
  ],
  '/dungeon-quest': [
    'Welcome to the dungeon. Pick your topics at the gate, then choose a chamber on the map.',
    'Rooms cost no hearts, so take your time. At the boss, every wrong answer costs a heart.',
    'Out of hearts? The boss starts over with new questions, and your cleared rooms stay cleared.',
    'Teachers: the gate has a link to share, so the class gets the same topics and course.',
  ],
};

/** For pages without their own tips */
export const GENERAL_TIPS = [
  'This simulation is still being built. Check back soon!',
  'Click me any time for a tip.',
];

// pages with chemicals on the bench, where the Guide wears its goggles over its
// eyes
export const WET_LABS = ['/titrations', '/electrochemistry'];

// the Dungeon Quest, where the Guide wears a hooded cloak and carries a lantern
export const QUEST_PAGE = '/dungeon-quest';

// games the Guide plays a part in itself, so the corner stays empty there
export const IN_GAME_PAGES = ['/balloon-riser', '/tug-of-bonds'];
