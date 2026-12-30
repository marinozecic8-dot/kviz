// OVDJE SE UPISUJU PITANJA. Promijeni tekst unutar navodnika.
// q = pitanje, a = odgovor. Kod cijena je a broj (npr. 6.50). Kod alkohola su hints tragovi.
export const STAGES = [
  {
    name: 'Znanje',
    categories: [
      {
        name: 'Povijest', kind: 'normal',
        clues: {
          100: { q: 'Povijest za 100: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          200: { q: 'Povijest za 200: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          300: { q: 'Povijest za 300: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          400: { q: 'Povijest za 400: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          500: { q: 'Povijest za 500: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          600: { q: 'Povijest za 600: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          700: { q: 'Povijest za 700: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
        },
      },
      {
        name: 'Geografija', kind: 'normal',
        clues: {
          100: { q: 'Geografija za 100: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          200: { q: 'Geografija za 200: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          300: { q: 'Geografija za 300: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          400: { q: 'Geografija za 400: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          500: { q: 'Geografija za 500: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          600: { q: 'Geografija za 600: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          700: { q: 'Geografija za 700: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
        },
      },
      {
        name: 'Nogomet', kind: 'normal',
        clues: {
          100: { q: 'Nogomet za 100: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          200: { q: 'Nogomet za 200: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          300: { q: 'Nogomet za 300: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          400: { q: 'Nogomet za 400: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          500: { q: 'Nogomet za 500: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          600: { q: 'Nogomet za 600: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          700: { q: 'Nogomet za 700: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
        },
      },
      {
        name: 'Igrice', kind: 'normal',
        clues: {
          100: { q: 'Igrice za 100: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          200: { q: 'Igrice za 200: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          300: { q: 'Igrice za 300: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          400: { q: 'Igrice za 400: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          500: { q: 'Igrice za 500: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          600: { q: 'Igrice za 600: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          700: { q: 'Igrice za 700: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
        },
      },
      {
        name: 'Anime', kind: 'normal',
        clues: {
          100: { q: 'Anime za 100: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          200: { q: 'Anime za 200: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          300: { q: 'Anime za 300: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          400: { q: 'Anime za 400: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          500: { q: 'Anime za 500: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          600: { q: 'Anime za 600: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          700: { q: 'Anime za 700: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
        },
      },
    ],
  },
  {
    name: 'Zabava',
    categories: [
      {
        name: 'Zagonetke', kind: 'normal',
        clues: {
          100: { q: 'Zagonetke za 100: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          200: { q: 'Zagonetke za 200: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          300: { q: 'Zagonetke za 300: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          400: { q: 'Zagonetke za 400: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          500: { q: 'Zagonetke za 500: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          600: { q: 'Zagonetke za 600: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          700: { q: 'Zagonetke za 700: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
        },
      },
      {
        name: 'Pomiješana slova', kind: 'normal',
        clues: {
          100: { q: 'Pomiješana slova za 100: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          200: { q: 'Pomiješana slova za 200: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          300: { q: 'Pomiješana slova za 300: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          400: { q: 'Pomiješana slova za 400: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          500: { q: 'Pomiješana slova za 500: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          600: { q: 'Pomiješana slova za 600: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          700: { q: 'Pomiješana slova za 700: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
        },
      },
      {
        name: 'Nabroji 5', kind: 'list',
        clues: {
          100: { q: 'Nabroji 5 za 100: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          200: { q: 'Nabroji 5 za 200: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          300: { q: 'Nabroji 5 za 300: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          400: { q: 'Nabroji 5 za 400: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          500: { q: 'Nabroji 5 za 500: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          600: { q: 'Nabroji 5 za 600: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
          700: { q: 'Nabroji 5 za 700: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor' },
        },
      },
      {
        name: 'Pogodi cijenu', kind: 'price',
        clues: {
          100: { q: 'Pogodi cijenu za 100: ovdje dolazi pitanje', a: 10 },
          200: { q: 'Pogodi cijenu za 200: ovdje dolazi pitanje', a: 20 },
          300: { q: 'Pogodi cijenu za 300: ovdje dolazi pitanje', a: 30 },
          400: { q: 'Pogodi cijenu za 400: ovdje dolazi pitanje', a: 40 },
          500: { q: 'Pogodi cijenu za 500: ovdje dolazi pitanje', a: 50 },
          600: { q: 'Pogodi cijenu za 600: ovdje dolazi pitanje', a: 60 },
          700: { q: 'Pogodi cijenu za 700: ovdje dolazi pitanje', a: 70 },
        },
      },
      {
        name: 'Pogodi alkohol', kind: 'clues',
        clues: {
          100: { q: 'Pogodi alkohol za 100: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor', hints: ['Trag 1', 'Trag 2', 'Trag 3'] },
          200: { q: 'Pogodi alkohol za 200: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor', hints: ['Trag 1', 'Trag 2', 'Trag 3'] },
          300: { q: 'Pogodi alkohol za 300: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor', hints: ['Trag 1', 'Trag 2', 'Trag 3'] },
          400: { q: 'Pogodi alkohol za 400: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor', hints: ['Trag 1', 'Trag 2', 'Trag 3'] },
          500: { q: 'Pogodi alkohol za 500: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor', hints: ['Trag 1', 'Trag 2', 'Trag 3'] },
          600: { q: 'Pogodi alkohol za 600: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor', hints: ['Trag 1', 'Trag 2', 'Trag 3'] },
          700: { q: 'Pogodi alkohol za 700: ovdje dolazi pitanje', a: 'ovdje dolazi odgovor', hints: ['Trag 1', 'Trag 2', 'Trag 3'] },
        },
      },
    ],
  },
];

export const stageNames = (stages) =>
  stages.map((s) => ({ name: s.name, categories: s.categories.map((c) => c.name) }));
