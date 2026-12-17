// Where the app's real-world values come from. Each data module names the
// sources behind its values, and each page lists them in its Sources footer.
// Check a value against its source before adding or changing it.

export interface Source {
  topic: string; // what the app takes from it
  author: string; // people or organization
  year: number; // published, or last updated for a web page
  title: string;
  publisher: string; // journal, database or website
  url: string; // a DOI where there is one
  accessed?: string; // YYYY-MM-DD, for web pages that can change
}

const WIKIPEDIA = { author: 'Wikipedia contributors', publisher: 'Wikipedia' };

const ALL = {
  electrodePotentials: {
    topic:
      'Standard reduction potentials, E° (25 °C, 1 M); the page credits each value to the CRC Handbook, Atkins or Bard et al.',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Standard electrode potential (data page)',
    url: 'https://en.wikipedia.org/wiki/Standard_electrode_potential_(data_page)',
    accessed: '2026-11-13',
  },
  vanDerWaals: {
    topic:
      'Helium’s van der Waals constants, a = 0.0346 L²·bar/mol² and b = 0.0238 L/mol; the page credits Weast, CRC Handbook of Chemistry and Physics (53rd ed., 1972)',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Van der Waals constants (data page)',
    url: 'https://en.wikipedia.org/wiki/Van_der_Waals_constants_(data_page)',
    accessed: '2026-11-18',
  },
  torr: {
    topic:
      'Pressure units: 1 atm = 101.325 kPa = 760 Torr exactly, and 1 mmHg is within 0.000015% of 1 Torr, so 760 mmHg = 1 atm; the page credits Cohen et al., Quantities, Units and Symbols in Physical Chemistry (IUPAC Green Book, 3rd ed., 2007)',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Torr',
    url: 'https://en.wikipedia.org/wiki/Torr',
    accessed: '2026-11-20',
  },
  codata: {
    topic: 'The Faraday constant F and the gas constant R',
    author: 'Tiesinga, E., Mohr, P. J., Newell, D. B. and Taylor, B. N.',
    year: 2021,
    title:
      'CODATA recommended values of the fundamental physical constants: 2018',
    publisher: 'Reviews of Modern Physics 93, 025010',
    url: 'https://doi.org/10.1103/RevModPhys.93.025010',
  },
  ciaawWeights: {
    topic: 'Atomic masses',
    author:
      'IUPAC Commission on Isotopic Abundances and Atomic Weights (CIAAW)',
    year: 2024,
    title: 'Abridged standard atomic weights',
    publisher: 'ciaaw.org',
    url: 'https://www.ciaaw.org/abridged-atomic-weights.htm',
    accessed: '2026-11-13',
  },
  stableIsotopes: {
    topic:
      'Atomic masses in brackets: the mass number of the most stable isotope, for elements with no standard atomic weight',
    ...WIKIPEDIA,
    year: 2026,
    title: 'List of chemical elements',
    url: 'https://en.wikipedia.org/wiki/List_of_chemical_elements',
    accessed: '2026-11-13',
  },
  nistAsd: {
    topic:
      'Electron configurations of the ground-state atoms, H to Ds (Rg to Og are theoretical predictions)',
    author: 'Kramida, A., Ralchenko, Yu., Reader, J. and NIST ASD Team',
    year: 2024,
    title: 'NIST Atomic Spectra Database (version 5.12)',
    publisher: 'National Institute of Standards and Technology',
    url: 'https://doi.org/10.18434/T4W30F',
  },
  paulingEN: {
    topic:
      'Electronegativity (Pauling scale), as tabulated from the CRC Handbook of Chemistry and Physics',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Electronegativities of the elements (data page)',
    url: 'https://en.wikipedia.org/wiki/Electronegativities_of_the_elements_(data_page)',
    accessed: '2026-11-13',
  },
  cordero: {
    topic: 'Covalent radii (single bonds)',
    author: 'Cordero, B., Gómez, V., Platero-Prats, A. E. et al.',
    year: 2008,
    title: 'Covalent radii revisited',
    publisher: 'Dalton Transactions, 2832–2838',
    url: 'https://doi.org/10.1039/B801115J',
  },
  metalloids: {
    topic:
      'Which elements count as metalloids (B, Si, Ge, As, Sb, Te and At; where to draw the line is a convention)',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Metalloid',
    url: 'https://en.wikipedia.org/wiki/Metalloid',
    accessed: '2026-11-13',
  },
  stateOfMatter: {
    topic:
      'How solids, liquids and gases differ: shape, volume, compressibility, and how their particles are spaced and move',
    ...WIKIPEDIA,
    year: 2026,
    title: 'State of matter',
    url: 'https://en.wikipedia.org/wiki/State_of_matter',
    accessed: '2026-11-17',
  },
  latentHeat: {
    topic:
      'Latent heat: a change of state absorbs or releases heat at a constant temperature (the page cites Perrot, A to Z of Thermodynamics, 1998)',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Latent heat',
    url: 'https://en.wikipedia.org/wiki/Latent_heat',
    accessed: '2026-11-17',
  },
  waterData: {
    topic:
      'Water: melting and boiling points, enthalpies of fusion and vaporization, heat capacities',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Water (data page)',
    url: 'https://en.wikipedia.org/wiki/Water_(data_page)',
    accessed: '2026-11-13',
  },
  benzeneWebBook: {
    topic:
      'Benzene: melting and boiling points, enthalpies of fusion and of vaporization at the boiling point, and the heat capacities of the solid (273 K), liquid (298.15 K) and gas (368.15 K)',
    author: 'Linstrom, P. J. and Mallard, W. G. (eds.)',
    year: 2025,
    title: 'NIST Chemistry WebBook, SRD 69: Benzene',
    publisher: 'National Institute of Standards and Technology',
    url: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C71432',
    accessed: '2026-11-16',
  },
  mercury: {
    topic:
      'Mercury: melting and boiling points, enthalpies of fusion and vaporization, liquid heat capacity',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Mercury (element)',
    url: 'https://en.wikipedia.org/wiki/Mercury_(element)',
    accessed: '2026-11-13',
  },
  janafMercury: {
    topic: 'Solid mercury’s heat capacity at its melting point',
    author: 'Chase, M. W.',
    year: 1998,
    title:
      'NIST-JANAF Thermochemical Tables, 4th ed. (Mercury, crystal and liquid)',
    publisher: 'Journal of Physical and Chemical Reference Data, Monograph 9',
    url: 'https://janaf.nist.gov/tables/Hg-001.html',
    accessed: '2026-11-13',
  },
  aceticAcid: {
    topic: 'pKa of acetic acid',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Acetic acid',
    url: 'https://en.wikipedia.org/wiki/Acetic_acid',
    accessed: '2026-11-13',
  },
  phosphoricAcid: {
    topic: 'pKa values of phosphoric acid',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Phosphoric acid',
    url: 'https://en.wikipedia.org/wiki/Phosphoric_acid',
    accessed: '2026-11-13',
  },
  ammonium: {
    topic: 'pKa of the ammonium ion (for ammonia)',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Ammonium',
    url: 'https://en.wikipedia.org/wiki/Ammonium',
    accessed: '2026-11-13',
  },
  indicators: {
    topic: 'Indicator colors and transition ranges',
    ...WIKIPEDIA,
    year: 2026,
    title: 'pH indicator',
    url: 'https://en.wikipedia.org/wiki/PH_indicator',
    accessed: '2026-11-13',
  },
  kw: {
    topic: 'The ion product of water, Kw = 1.0 × 10⁻¹⁴ near 25 °C',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Self-ionization of water',
    url: 'https://en.wikipedia.org/wiki/Self-ionization_of_water',
    accessed: '2026-11-13',
  },
  openstaxIons: {
    topic:
      'Ion charges: common polyatomic ions (Table 2.5); monatomic ions by group (Figure 2.29 and Examples 2.8–2.10): 1+ for group 1, 2+ for group 2, Al³⁺, N³⁻, 2− for group 16 and 1− for group 17; a metal with a nonmetal is usually ionic, though aluminum chloride, AlCl₃, is not',
    author: 'Flowers, P., Theopold, K., Langley, R. and Robinson, W. R.',
    year: 2019,
    title: 'Chemistry 2e, section 2.6: Molecular and Ionic Compounds',
    publisher: 'OpenStax',
    url: 'https://openstax.org/books/chemistry-2e/pages/2-6-molecular-and-ionic-compounds',
    accessed: '2026-11-16',
  },
  shannonRadii: {
    topic:
      'Ionic radii (Shannon’s 1976 effective radii, 6-coordinate; N³⁻ 4-coordinate), as tabulated from Shannon, R. D. (1976), Acta Crystallographica A 32, 751–767, doi:10.1107/S0567739476001551',
    ...WIKIPEDIA,
    year: 2026,
    title: 'Ionic radius',
    url: 'https://en.wikipedia.org/wiki/Ionic_radius',
    accessed: '2026-12-03',
  },
  openstaxIonic: {
    topic:
      'A main-group atom forming a cation tends to lose all its valence electrons, taking the electronic structure of the noble gas before it',
    author: 'Flowers, P., Theopold, K., Langley, R. and Robinson, W. R.',
    year: 2019,
    title: 'Chemistry 2e, section 7.1: Ionic Bonding',
    publisher: 'OpenStax',
    url: 'https://openstax.org/books/chemistry-2e/pages/7-1-ionic-bonding',
    accessed: '2026-12-01',
  },
  openstaxBonds: {
    topic:
      'Bond type from the electronegativity difference, a general guide with many exceptions (Figure 7.8): below 0.4 nonpolar covalent, 0.4 to 1.8 polar covalent, above 1.8 ionic; a metal with a nonmetal is often ionic even below 1.8 (MnI₂, 1.0)',
    author: 'Flowers, P., Theopold, K., Langley, R. and Robinson, W. R.',
    year: 2019,
    title: 'Chemistry 2e, section 7.2: Covalent Bonding',
    publisher: 'OpenStax',
    url: 'https://openstax.org/books/chemistry-2e/pages/7-2-covalent-bonding',
    accessed: '2026-12-01',
  },
  openstaxReactions: {
    topic:
      'Solubility of common ionic compounds in water (Table 4.1) and the common strong acids (Table 4.2)',
    author: 'Flowers, P., Theopold, K., Langley, R. and Robinson, W. R.',
    year: 2019,
    title: 'Chemistry 2e, section 4.2: Classifying Chemical Reactions',
    publisher: 'OpenStax',
    url: 'https://openstax.org/books/chemistry-2e/pages/4-2-classifying-chemical-reactions',
    accessed: '2026-11-16',
  },
  openstaxStrength: {
    topic: 'The common strong acids and strong bases (Figure 14.6)',
    author: 'Flowers, P., Theopold, K., Langley, R. and Robinson, W. R.',
    year: 2019,
    title: 'Chemistry 2e, section 14.3: Relative Strengths of Acids and Bases',
    publisher: 'OpenStax',
    url: 'https://openstax.org/books/chemistry-2e/pages/14-3-relative-strengths-of-acids-and-bases',
    accessed: '2026-11-16',
  },
  cccbdb: {
    topic:
      'Bond angles: water H–O–H 104.4776° (Hoy and Bunker, 1979) and ammonia H–N–H 106.67° (Herzberg, 1966)',
    author: 'NIST',
    year: 2022,
    title:
      'Computational Chemistry Comparison and Benchmark Database, Release 22: experimental geometries',
    publisher: 'NIST Standard Reference Database 101',
    url: 'https://cccbdb.nist.gov/expgeom2x.asp?casno=7732185',
    accessed: '2026-11-16',
  },
  standardAtmosphere: {
    topic:
      'The air at each height: sea-level 288.15 K and 101 325 Pa, cooling 6.5 K/km up to 11 km, with dry air’s molar mass 28.9644 g/mol',
    author: 'NOAA, NASA and the U.S. Air Force',
    year: 1976,
    title: 'U.S. Standard Atmosphere, 1976',
    publisher: 'U.S. Government Printing Office (NTRS 19770009539)',
    url: 'https://ntrs.nasa.gov/citations/19770009539',
    accessed: '2026-11-18',
  },
  siBrochure: {
    topic: 'Celsius and kelvin: t/°C = T/K − 273.15',
    author: 'Bureau International des Poids et Mesures (BIPM)',
    year: 2019,
    title: 'The International System of Units (SI), 9th edition',
    publisher: 'BIPM',
    url: 'https://www.bipm.org/en/publications/si-brochure',
    accessed: '2026-11-18',
  },
  gaDataCollection: {
    topic:
      'What Google Analytics collects by default (number of users, session statistics, approximate location, browser and device), and its random client ID in a first-party cookie named _ga',
    author: 'Google',
    year: 2026,
    title: 'Data collection',
    publisher: 'Analytics Help',
    url: 'https://support.google.com/analytics/answer/11593727',
    accessed: '2026-12-16',
  },
  gaSafeguarding: {
    topic:
      'Google Analytics does not log or store IP addresses, and visitors may disable or delete its cookies',
    author: 'Google',
    year: 2026,
    title: 'Safeguarding your data',
    publisher: 'Analytics Help',
    url: 'https://support.google.com/analytics/answer/6004245',
    accessed: '2026-12-16',
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof ALL;
export const SOURCES: Record<SourceId, Source> = ALL;
