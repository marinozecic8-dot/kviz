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
          100: { q: "Kako se zove Hajdukov stadion?", a: "Poljud" },
          200: { q: "Tko je bio izbornik Hrvatske na SP-u 2018. u Rusiji?", a: "Zlatko Dalić" },
          300: { q: "Koja je reprezentacija osvojila SP 2022. u Kataru?", a: "Argentina" },
          400: { q: "U kojem je talijanskom klubu Diego Maradona postao legenda?", a: "Napoli" },
          500: { q: "Koji je hrvatski vratar obranio tri penala protiv Danske na SP-u 2018.?", a: "Danijel Subašić" },
          600: { q: "Protiv koje je reprezentacije Hrvatska osvojila 3. mjesto na SP-u 2022.?", a: "Maroko" },
          700: { q: "Koliko je golova Davor Šuker zabio na Svjetskom prvenstvu 1998.?", a: "6" },
        },
      },
      {
        name: "Igrice", kind: "normal",
        clues: {
          100: { q: "Kako se zove brat Super Marija?", a: "Luigi" },
          200: { q: "U kojoj igri gradiš od kocki i čuvaš se Creepera?", a: "Minecraft" },
          300: { q: "U kojem se izmišljenom gradu odvija radnja igre GTA V?", a: "Los Santos" },
          400: { q: "Kako se zove odmetnik kojim igraš kroz glavni dio priče igre Red Dead Redemption 2?", a: "Arthur Morgan" },
          500: { q: "Kako se zove najpoznatija pustinjska mapa u igri Counter-Strike?", a: "Dust II" },
          600: { q: "Pod kojim se imenom Mario pojavio u svojoj prvoj igri, Donkey Kong iz 1981.?", a: "Jumpman" },
          700: { q: "Kako se zove umjetna inteligencija koja te testira u igri Portal?", a: "GLaDOS" },
        },
      },
      {
        name: "Anime", kind: "normal",
        clues: {
          100: { q: "Kako se zove Gokuov stariji sin u animeu Dragon Ball?", a: "Gohan" },
          200: { q: "Koliko mačeva koristi Zoro iz One Piecea u svom poznatom stilu borbe?", a: "Tri" },
          300: { q: "Koji sport igra Shoyo Hinata u animeu Haikyu!!?", a: "Odbojku" },
          400: { q: "Kako se zove demonska lisica zapečaćena u Narutu?", a: "Kurama" },
          500: { q: "U kojem je animeu glavni lik lovac na ucjene Spike Spiegel?", a: "Cowboy Bebop" },
          600: { q: "Kako se zovu tri zida koja štite ljude u animeu Attack on Titan?", a: "Maria, Rose i Sina" },
          700: { q: "Koje je pravo ime detektiva L iz Death Notea?", a: "L Lawliet" },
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
          500: { q: "Puž je na dnu bunara dubokog 10 metara. Danju se popne 3 metra, a noću sklizne 2. Koji dan će izaći?", a: "Osmi dan" },
          600: { q: "Čovjek živi na 10. katu. Ujutro se liftom spusti u prizemlje, a navečer se vozi samo do 7. kata pa ide pješke, osim kad pada kiša. Zašto?", a: "Nizak je i gumb za 10. kat dohvati samo kišobranom" },
          700: { q: "Nemam braće ni sestara, a otac čovjeka na slici sin je mog oca. Tko je na slici?", a: "Moj sin" },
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
          600: { q: "Složi riječ: CAPNAJMAŠ", a: "ŠAMPANJAC" },
          700: { q: "Složi riječ: HIČAPONTERIR", a: "PIROTEHNIČAR" },
        },
      },
      {
        name: "Nabroji 5", kind: "list",
        clues: {
          100: { q: "Nabroji 5 vrsta voća", a: "Jabuka, kruška, banana, naranča, jagoda, šljiva, trešnja, breskva", accept: ["Jabuka", "Kruška", "Banana", "Naranča", "Mandarina", "Limun", "Limeta", "Grejp", "Jagoda", "Malina", "Kupina", "Borovnica", "Ribiz", "Trešnja", "Višnja", "Šljiva", "Breskva", "Nektarina", "Marelica", "Smokva", "Grožđe", "Lubenica", "Dinja", "Ananas", "Mango", "Kivi", "Papaja", "Avokado", "Šipak", "Nar", "Dunja", "Mušmula", "Kokos", "Datulja", "Liči", "Marakuja", "Kaki", "Brusnica", "Aronija", "Murva", "Dud", "Drenjina", "Oskoruša", "Pomelo", "Klementina", "Maraska"] },
          200: { q: "Nabroji 5 hrvatskih otoka", a: "Krk, Cres, Brač, Hvar, Pag, Korčula, Vis, Rab", accept: ["Krk", "Cres", "Brač", "Hvar", "Pag", "Korčula", "Dugi otok", "Mljet", "Rab", "Vis", "Lošinj", "Ugljan", "Pašman", "Šolta", "Čiovo", "Lastovo", "Murter", "Vir", "Iž", "Olib", "Silba", "Molat", "Ist", "Premuda", "Susak", "Unije", "Ilovik", "Kornat", "Žirje", "Kaprije", "Zlarin", "Prvić", "Krapanj", "Drvenik Veli", "Drvenik Mali", "Šipan", "Lopud", "Koločep", "Lokrum", "Biševo", "Sveti Klement", "Galešnjak", "Goli otok", "Svetac", "Palagruža", "Jabuka", "Sestrunj", "Rivanj", "Zverinac", "Ošljak", "Vrgada", "Rava", "Brijuni"] },
          300: { q: "Nabroji 5 koktela", a: "Mojito, Margarita, Cuba Libre, Piña colada, Negroni, Daiquiri, Aperol Spritz", accept: ["Mojito", "Margarita", "Cuba Libre", "Piña colada", "Negroni", "Daiquiri", "Aperol Spritz", "Spritz", "Martini", "Manhattan", "Cosmopolitan", "Sex on the Beach", "Tequila Sunrise", "Long Island Ice Tea", "Bloody Mary", "Mai Tai", "Caipirinha", "Caipiroska", "Gin tonic", "Vodka juice", "Whiskey Sour", "Old Fashioned", "Moscow Mule", "Blue Lagoon", "White Russian", "Black Russian", "Espresso Martini", "Porn Star Martini", "Hugo", "Bellini", "Mimosa", "Irish Coffee", "B52", "Screwdriver", "Americano", "Bambus", "Gemišt", "Jägerbomb", "Kamikaza", "Zombie", "Paloma", "Sangria", "French 75", "Gin Fizz", "Tom Collins", "Amaretto Sour", "Pisco Sour", "Godfather"] },
          400: { q: "Nabroji 5 država na slovo M", a: "Mađarska, Malta, Meksiko, Maroko, Monako, Mongolija, Moldavija, Mozambik", accept: ["Mađarska", "Madagaskar", "Malavi", "Malezija", "Maldivi", "Mali", "Malta", "Maroko", "Marshallovi Otoci", "Mauricijus", "Mauritanija", "Meksiko", "Mikronezija", "Mjanmar", "Moldavija", "Monako", "Mongolija", "Mozambik"] },
          500: { q: "Nabroji 5 glavnih gradova u Južnoj Americi", a: "Buenos Aires, Lima, Santiago, Bogotá, Caracas, Quito, Montevideo, Asunción", accept: ["Buenos Aires", "La Paz", "Sucre", "Brasília", "Santiago", "Bogotá", "Quito", "Georgetown", "Asunción", "Lima", "Paramaribo", "Montevideo", "Caracas"] },
          600: { q: "Nabroji 5 rijeka u Africi", a: "Nil, Kongo, Niger, Zambezi, Limpopo, Senegal, Okavango, Orange", accept: ["Nil", "Kongo", "Niger", "Zambezi", "Limpopo", "Senegal", "Okavango", "Orange", "Gambija", "Volta", "Ubangi", "Kasai", "Benue", "Shebelle", "Juba", "Rufiji", "Ruvuma", "Cunene", "Kwanza", "Sanaga", "Ogooué", "Plavi Nil", "Bijeli Nil", "Atbara", "Omo", "Chari", "Vaal", "Save", "Komati", "Luangwa", "Kafue", "Shire", "Lualaba", "Awash", "Tana", "Medjerda", "Sebou", "Moulouya"] },
          700: { q: "Nabroji 5 kemijskih elemenata čiji simbol ima samo jedno slovo", a: "Vodik (H), Ugljik (C), Dušik (N), Kisik (O), Sumpor (S), Fosfor (P), Kalij (K), Jod (I), Uran (U)", accept: ["Vodik", "Bor", "Ugljik", "Dušik", "Kisik", "Fluor", "Fosfor", "Sumpor", "Kalij", "Vanadij", "Itrij", "Jod", "Volfram", "Uran"] },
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
          100: { q: "Koji je alkohol u ovoj boci?", a: "Tequila", hints: ["Dolazi iz Meksika.", "Radi se od plave agave.", "Prije gutljaja ide sol, a poslije njega limun."], img: "b1" },
          200: { q: "Koji je alkohol u ovoj boci?", a: "Jägermeister", hints: ["Njemački biljni liker koji se pije ledeno hladan.", "U njemu je 56 vrsta bilja i začina.", "Na etiketi je jelen s križem među rogovima."], img: "b2" },
          300: { q: "Koji je alkohol u ovoj boci?", a: "Disaronno", hints: ["Slatki talijanski liker boje jantara.", "Miriše na bademe pa ga mnogi zovu amaretto.", "Ima veliki četvrtasti čep, a ime mu počinje slovom D."], img: "b5" },
          400: { q: "Koji je alkohol u ovoj boci?", a: "Absolut vodka", hints: ["Proziran je poput vode.", "Dolazi iz Švedske.", "Poznata vodka čije ime počinje slovom A."], img: "b4" },
          500: { q: "Koji je alkohol u ovoj boci?", a: "Badel Prima Brand", hints: ["Jantarno žestoko piće, čest gost u domaćim vitrinama.", "Radi se od vinskih destilata, po tradicionalnoj recepturi.", "Proizvodi ga zagrebački Badel, a ime mu zvuči kao „prvoklasna marka“."], img: "b3" },
          600: { q: "Koji je alkohol u ovoj boci?", a: "Badel Pelinkovac", hints: ["Taman i gorak biljni liker iz Hrvatske.", "Ovaj proizvođač iz Zagreba radi od 1862. godine.", "Glavna biljka latinski se zove Artemisia absinthium."], img: "b6" },
          700: { q: "Koji je alkohol u ovoj boci?", a: "Badel Višnjevac", hints: ["Sladak liker tamnocrvene boje.", "Radi ga isti zagrebački proizvođač kao i poznati gorki liker.", "Dobiva se od kiselog voća s košticom, rođaka trešnje."], img: "b7" },
        },
      },
    ],
  },
];

export const stageNames = (stages) =>
  stages.map((s) => ({ name: s.name, categories: s.categories.map((c) => c.name) }));
