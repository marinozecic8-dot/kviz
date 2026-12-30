// OVDJE SU PITANJA. Promijeni tekst unutar navodnika.
// q = pitanje, a = odgovor. Kod cijena je a broj (npr. 6.50). Kod alkohola su hints tragovi.
export const STAGES = [
  {
    name: "Znanje",
    categories: [
      {
        name: "Povijest", kind: "normal",
        clues: {
          100: { q: "Koji je slavni putnički brod potonuo 1912. nakon sudara sa santom leda?", a: "Titanic" },
          200: { q: "Koji je rimski car sagradio palaču oko koje je nastao današnji Split?", a: "Dioklecijan" },
          300: { q: "Koje je godine pao Berlinski zid?", a: "1989." },
          400: { q: "Koje je godine Carigrad pao u ruke Osmanlija?", a: "1453." },
          500: { q: "Koji je engleski kralj 1215. bio prisiljen prihvatiti Veliku povelju sloboda (Magna Carta)?", a: "Ivan bez Zemlje" },
          600: { q: "Koji je Napoleonov maršal 1808. ukinuo Dubrovačku Republiku?", a: "Auguste de Marmont" },
          700: { q: "U kojoj su bitki 1071. Seldžuci zarobili bizantskog cara Romana IV. Diogena?", a: "U bitki kod Manzikerta" },
        },
      },
      {
        name: "Geografija", kind: "normal",
        clues: {
          100: { q: "Koja europska država na zemljovidu ima oblik čizme?", a: "Italija" },
          200: { q: "Na kojem se hrvatskom otoku nalazi Supetar?", a: "Na Braču" },
          300: { q: "Koji je glavni grad Australije?", a: "Canberra" },
          400: { q: "Koje je najdublje jezero na svijetu?", a: "Bajkalsko jezero" },
          500: { q: "Kako se zove najviši vrh Hrvatske, na planini Dinari?", a: "Sinjal (1831 m)" },
          600: { q: "Koja velika afrička rijeka dvaput presijeca ekvator?", a: "Kongo" },
          700: { q: "Koje su dvije države okružene isključivo državama koje same nemaju izlaz na more?", a: "Lihtenštajn i Uzbekistan" },
        },
      },
      {
        name: "Nogomet", kind: "normal",
        clues: {
          100: { q: "Koliko igrača jedne momčadi počinje nogometnu utakmicu na terenu?", a: "11" },
          200: { q: "Koji je hrvatski nogometaš osvojio Zlatnu loptu 2018. godine?", a: "Luka Modrić" },
          300: { q: "Koja je reprezentacija osvojila Svjetsko prvenstvo 2026.?", a: "Španjolska" },
          400: { q: "Koji je klub u finalu Lige prvaka 2005. protiv Milana nadoknadio 0:3 i osvojio naslov?", a: "Liverpool" },
          500: { q: "Koliko je golova Davor Šuker zabio na Svjetskom prvenstvu 1998.?", a: "6" },
          600: { q: "Koji je engleski klub Dinamo pobijedio u finalu Kupa velesajamskih gradova 1967.?", a: "Leeds United" },
          700: { q: "Tko je zabio prvi hrvatski gol na svjetskim prvenstvima, 1998. protiv Jamajke?", a: "Mario Stanić" },
        },
      },
      {
        name: "Igrice", kind: "normal",
        clues: {
          100: { q: "Kako se zove brat Super Marija?", a: "Luigi" },
          200: { q: "U kojoj igri gradiš od kocki i čuvaš se Creepera?", a: "Minecraft" },
          300: { q: "Kako se zove vještac, glavni junak igre The Witcher 3?", a: "Geralt iz Rivije" },
          400: { q: "Kako se zove odmetnik kojim igraš kroz glavni dio priče igre Red Dead Redemption 2?", a: "Arthur Morgan" },
          500: { q: "Koji je hrvatski studio napravio igru Serious Sam?", a: "Croteam" },
          600: { q: "Pod kojim se imenom Mario pojavio u svojoj prvoj igri, Donkey Kong iz 1981.?", a: "Jumpman" },
          700: { q: "Koji je japanski dizajner stvorio igru Pac-Man?", a: "Toru Iwatani" },
        },
      },
      {
        name: "Anime", kind: "normal",
        clues: {
          100: { q: "Kako se zove žuti Pokémon koji ispaljuje munje i prati Asha?", a: "Pikachu" },
          200: { q: "Što Naruto želi postati?", a: "Hokage" },
          300: { q: "Kako se zove Tanjirova sestra u animeu Demon Slayer?", a: "Nezuko" },
          400: { q: "Kako se zove bog smrti čiju bilježnicu pronalazi Light Yagami u Death Noteu?", a: "Ryuk" },
          500: { q: "U kojem je animeu glavni lik lovac na ucjene Spike Spiegel?", a: "Cowboy Bebop" },
          600: { q: "Koji je autor mange Astro Boy, poznat kao \"bog mange\"?", a: "Osamu Tezuka" },
          700: { q: "Tko je režirao anime film \"Akira\" iz 1988. godine?", a: "Katsuhiro Otomo" },
        },
      },
    ],
  },
  {
    name: "Zabava",
    categories: [
      {
        name: "Zagonetke", kind: "normal",
        clues: {
          100: { q: "Ima zube, a ne grize, i svako jutro prolazi kroz kosu. Što je to?", a: "Češalj" },
          200: { q: "Što više briše, to je mokriji. Što je to?", a: "Ručnik" },
          300: { q: "Tvoje je, ali ga drugi koriste puno češće nego ti. Što je to?", a: "Ime" },
          400: { q: "Što više iz nje uzimaš, to je veća. Što je to?", a: "Rupa" },
          500: { q: "Ima gradove bez kuća, šume bez drveća i rijeke bez vode. Što je to?", a: "Zemljopisna karta (zemljovid)" },
          600: { q: "Čim izgovoriš moje ime, više me nema. Što sam?", a: "Tišina" },
          700: { q: "Putuje po cijelom svijetu, a stalno sjedi u svom kutu. Što je to?", a: "Poštanska marka" },
        },
      },
      {
        name: "Pomiješana slova", kind: "normal",
        clues: {
          100: { q: "Složi riječ: NECUS", a: "SUNCE" },
          200: { q: "Složi riječ: GJISEN", a: "SNIJEG" },
          300: { q: "Složi riječ: ĆAJVISE", a: "SVIJEĆA" },
          400: { q: "Složi riječ: TOVRMATE", a: "VATROMET" },
          500: { q: "Složi riječ: DRAMINANA", a: "MANDARINA" },
          600: { q: "Složi riječ: TRIČAKSETA", a: "ČESTITARKA" },
          700: { q: "Složi riječ: HIČAPONTERIR", a: "PIROTEHNIČAR" },
        },
      },
      {
        name: "Nabroji 5", kind: "list",
        clues: {
          100: { q: "Nabroji 5 vrsta voća", a: "Jabuka, kruška, banana, naranča, jagoda, šljiva, trešnja, breskva" },
          200: { q: "Nabroji 5 hrvatskih otoka", a: "Krk, Cres, Brač, Hvar, Pag, Korčula, Vis, Rab" },
          300: { q: "Nabroji 5 koktela", a: "Mojito, Margarita, Cuba Libre, Piña colada, Negroni, Daiquiri, Aperol Spritz" },
          400: { q: "Nabroji 5 država na slovo M", a: "Mađarska, Malta, Meksiko, Maroko, Monako, Mongolija, Moldavija, Mozambik" },
          500: { q: "Nabroji 5 glavnih gradova u Južnoj Americi", a: "Buenos Aires, Lima, Santiago, Bogotá, Caracas, Quito, Montevideo, Asunción" },
          600: { q: "Nabroji 5 rijeka u Africi", a: "Nil, Kongo, Niger, Zambezi, Limpopo, Senegal, Okavango, Orange" },
          700: { q: "Nabroji 5 kemijskih elemenata čiji simbol ima samo jedno slovo", a: "Vodik (H), Ugljik (C), Dušik (N), Kisik (O), Sumpor (S), Fosfor (P), Kalij (K), Jod (I), Uran (U)" },
        },
      },
      {
        name: "Pogodi cijenu", kind: "price",
        clues: {
          100: { q: "Koliko stoji standardno izdanje igre GTA VI za PlayStation 5, izdane 2026., u eurima?", a: 79.99 },
          200: { q: "Koliko košta karta za jednu odraslu osobu na trajektu Split–Supetar 2026., u eurima?", a: 6.5 },
          300: { q: "Preporučena cijena konzole PlayStation 5 s pogonom za diskove od travnja 2026., u eurima?", a: 649.99 },
          400: { q: "Ulaznica za odraslu osobu liftom do vrha Eiffelova tornja u 2026. godini, u eurima?", a: 36.7 },
          500: { q: "Službena cijena seta LEGO Titanic (10294), s više od 9000 kockica, u eurima?", a: 679.99 },
          600: { q: "Najskuplje sjedalo na Bečkom novogodišnjem koncertu 1. siječnja 2027., po službenoj cijeni, u eurima?", a: 1320 },
          700: { q: "Loža na katu (Tiered Box, oko 12 osoba) na Bečkom opernom balu 2027., bez ulaznica, u eurima?", a: 27000 },
        },
      },
      {
        name: "Pogodi alkohol", kind: "clues",
        clues: {
          100: { q: "Koji je alkohol u crnoj boci?", a: "Tequila", hints: ["Često se pije naiskap iz male čašice, uz poseban mali ritual.", "Domovina mu je Meksiko, a proizvodi se od plave agave.", "Prije gutljaja liznete sol, a nakon njega zagrizete krišku limuna ili limete."] },
          200: { q: "Koji je alkohol u crnoj boci?", a: "Baileys", hints: ["Sladak je i gladak, a mnogi ga piju s ledom ili ga dodaju u kavu.", "Na tržište je stigao 1974. godine, a dolazi iz Irske.", "Kremasti je liker od viskija i vrhnja, s okusom kakaa."] },
          300: { q: "Koji je alkohol u crnoj boci?", a: "Jägermeister", hints: ["Taman je biljni liker koji se najčešće poslužuje ledeno hladan.", "Nastao je 1934. godine u njemačkom gradu Wolfenbüttelu, a sadrži 56 vrsta bilja i začina.", "Na etiketi njegove zelene boce nalazi se jelen s križem među rogovima."] },
          400: { q: "Koji je alkohol u crnoj boci?", a: "Pelinkovac", hints: ["Tamno piće koje se često pije prije ili poslije obilnog obroka, uz led i krišku limuna.", "Jedan od njegovih najpoznatijih proizvođača je zagrebačka tvrtka s tradicijom od 1862. godine.", "Gorki je biljni liker nazvan po biljci latinskog imena Artemisia absinthium."] },
          500: { q: "Koji je alkohol u crnoj boci?", a: "Aperol", hints: ["Gorkasto-sladak je i ima znatno manje alkohola od većine žestokih pića.", "Predstavljen je 1919. godine u Padovi, a među sastojcima su mu gorka naranča, rabarbara i lincura.", "Jarko je narančast i glavni je sastojak popularnog špricera s pjenušcem i mineralnom vodom."] },
          600: { q: "Koji je alkohol u crnoj boci?", a: "Campari", hints: ["Izrazito je gorak, a točan recept proizvođač čuva kao tajnu.", "Nastao je 1860. godine u talijanskom gradu Novari, a proslavio se u Milanu.", "Jarko je crven i, uz džin i crveni vermut, čini koktel Negroni."] },
          700: { q: "Koji je alkohol u crnoj boci?", a: "Cointreau", hints: ["Proziran je poput vode, ali sladak i jak, s 40 % alkohola.", "Dolazi iz okolice francuskog grada Angersa, a recept mu je dovršen 1875. godine.", "Liker od kore slatkih i gorkih naranči, prodaje se u četvrtastoj boci jantarne boje i ide u koktel Margarita."] },
        },
      },
    ],
  },
];

export const stageNames = (stages) =>
  stages.map((s) => ({ name: s.name, categories: s.categories.map((c) => c.name) }));
