import { SubjectId } from '../types';
import { SUBJECT_META } from './curriculum';

export type PosterPortraitKind =
  | 'navoiy'
  | 'khwarizmi'
  | 'shakespeare'
  | 'pushkin'
  | 'temur'
  | 'ibnsino'
  | 'mendeleev'
  | 'newton'
  | 'lovelace'
  | 'behzod'
  | 'avloniy'
  | 'champion'
  | 'farghani';

export type PosterStyle = 'portrait' | 'infographic';

export interface WallPosterInfo {
  subject: SubjectId;
  posterStyle: PosterStyle;
  posterTitle: string;
  scholarName: string;
  years: string;
  quote: string;
  discoveryTitle: string;
  summaryUz: string;
  badgeLabel: string;
  accentHex: string;
  bgHex: string;
  portrait: PosterPortraitKind;
  portraitImage: string;
  secondaryPortraitImage?: string;
  chartTitle: string;
  chartMotif: string[];
}

export const SCHOOL_WALL_POSTERS: Record<SubjectId, WallPosterInfo> = {
  alifbe: {
    subject: 'alifbe',
    posterStyle: 'infographic',
    posterTitle: "O'zbek Alifbosi: Unli va Undoshlar",
    scholarName: "O'zbek Alifbosi Jadvali",
    years: '29 Harf • 6 Unli',
    quote: "«Kitob — barcha bilimlarning oltin kalitidir»",
    discoveryTitle: "Unli tovushlar, undoshlar va harf birikmalari",
    summaryUz:
      "O'zbek alifbosida 6 ta unli tovush — A, O, I, U, E, O' va 23 ta undosh hamda Sh, Ch, Ng birikmalari mavjud. Harflarni bilish ravon o'qish va yozishga yo'l ochadi.",
    badgeLabel: 'ALIFBE • SAVODXONLIK',
    accentHex: SUBJECT_META.alifbe.color,
    bgHex: '#FFFBF2',
    portrait: 'navoiy',
    portraitImage: '/assets/posters/navoiy.webp',
    chartTitle: 'Unli va Undosh Harflar',
    chartMotif: ["A · O · I · U · E · O'", 'SH · CH · NG'],
  },
  ona_tili: {
    subject: 'ona_tili',
    posterStyle: 'portrait',
    posterTitle: 'Alisher Navoiy — Ona Tili Sultoni',
    scholarName: 'Alisher Navoiy',
    years: '1441–1501',
    quote: "«Tilga e'tibor — elga e'tibor»",
    discoveryTitle: "Turkiy tilning boyligi va so'z san'ati",
    summaryUz:
      "Alisher Navoiy 1441–1501-yillarda yashagan buyuk o'zbek shoiri. Asarlarida 26 mingdan ortiq so'zdan foydalanib, ona tilimiz qudratini isbotlagan.",
    badgeLabel: 'ONA TILI • ADABIYOT',
    accentHex: SUBJECT_META.ona_tili.color,
    bgHex: '#F4FBFC',
    portrait: 'navoiy',
    portraitImage: '/assets/posters/navoiy.webp',
    chartTitle: 'So‘z Xazinasi',
    chartMotif: ['26 000+ turkiy so‘z', 'Xamsa · Muhokama'],
  },
  oqish: {
    subject: 'oqish',
    posterStyle: 'portrait',
    posterTitle: 'Kitobxonlik va Buyuk Adiblar',
    scholarName: 'Alisher Navoiy («Xamsa»)',
    years: '1441–1501',
    quote: "«Bilim — aql chirog'i, kitob — qalb quyoshi»",
    discoveryTitle: "Besh doston va hikmatlar xazinasi",
    summaryUz:
      "Alisher Navoiyning «Xamsa» asari besh ulkan dostondan iborat bo'lib, unda ilm, do'stlik va halollik ulug'lanadi.",
    badgeLabel: "O'QISH SAVODXONLIGI",
    accentHex: SUBJECT_META.oqish.color,
    bgHex: '#FFFBEB',
    portrait: 'navoiy',
    portraitImage: '/assets/posters/navoiy.webp',
    chartTitle: 'Xamsa — 5 Doston',
    chartMotif: ['Hayrat ul-abror', 'Farhod va Shirin'],
  },
  math: {
    subject: 'math',
    posterStyle: 'portrait',
    posterTitle: 'Muhammad al-Xorazmiy — Algebra Asoschisi',
    scholarName: 'Muhammad al-Xorazmiy',
    years: '783–850',
    quote: "«Algebra va algoritm fanining buyuk asoschisi»",
    discoveryTitle: "Al-jabr val-muqobala · O'nlik sanoq tizimi",
    summaryUz:
      "Muhammad al-Xorazmiy 783–850-yillarda yashagan buyuk matematik. U algebra faniga asos solgan va «algoritm» atamasi uning nomidan kelib chiqqan.",
    badgeLabel: 'MATEMATIKA • ALGEBRA',
    accentHex: SUBJECT_META.math.color,
    bgHex: '#F3F7FF',
    portrait: 'khwarizmi',
    portraitImage: '/assets/posters/khwarizmi.webp',
    chartTitle: 'Geometriya & Formula',
    chartMotif: ['a² + b² = c²', 'ax + b = c · 0..9'],
  },
  english: {
    subject: 'english',
    posterStyle: 'infographic',
    posterTitle: 'English Around The World',
    scholarName: 'English World Map & Greetings',
    years: 'Global Language',
    quote: '"To learn a language is to have one more window"',
    discoveryTitle: 'Jahon xaritasi, salomlashish va kundalik iboralar',
    summaryUz:
      "Ingliz tili dunyoning besh qit'asida so'zlashiladigan xalqaro muloqot tilidir. Uilyam Shekspir aytganidek, yangi til o'rganish dunyoga yana bir deraza ochadi.",
    badgeLabel: 'ENGLISH • JAHON TILI',
    accentHex: SUBJECT_META.english.color,
    bgHex: '#F2FCF5',
    portrait: 'shakespeare',
    portraitImage: '/assets/posters/shakespeare.webp',
    chartTitle: 'English World Map',
    chartMotif: ['Hello · Knowledge', '5 Continents · 1.5B+'],
  },
  rus_tili: {
    subject: 'rus_tili',
    posterStyle: 'portrait',
    posterTitle: 'A.S. Pushkin — Rus Adabiyoti',
    scholarName: 'A.S. Pushkin',
    years: '1799–1837',
    quote: '«Чтение — вот лучшее учение»',
    discoveryTitle: "Mutolaa — eng yaxshi ilm olishdir",
    summaryUz:
      "Aleksandr Sergeyevich Pushkin — mashhur rus shoiri. Uning «Chteniye — vot luchsheye ucheniye» so'zlari «Kitob o'qish — eng yaxshi o'rganishdir» degan ma'noni anglatadi.",
    badgeLabel: 'RUS TILI • РУССКИЙ ЯЗЫК',
    accentHex: SUBJECT_META.rus_tili.color,
    bgHex: '#F5F6FF',
    portrait: 'pushkin',
    portraitImage: '/assets/posters/pushkin.webp',
    chartTitle: 'Русский алфавит',
    chartMotif: ['А · Б · В ... Я (33)', 'Слово · Книга'],
  },
  pe: {
    subject: 'pe',
    posterStyle: 'infographic',
    posterTitle: "Sog'lom Turmush Tarzi va Olimpiada",
    scholarName: "Sog'lom Turmush & Olimpiya Halqalari",
    years: '5 Qit’a • Sport',
    quote: "«Tezroq, balandroq, kuchliroq — birgalikda!»",
    discoveryTitle: "Olimpiada ramzi, sport turlari va chiniqish qoidalari",
    summaryUz:
      "Olimpiadaning besh halqasi besh qit'aning do'stligini bildiradi. Har kuni badantarbiya qilish, yugurish va to'g'ri ovqatlanish tanani baquvvat qiladi.",
    badgeLabel: 'JISMONIY TARBIYA • SPORT',
    accentHex: SUBJECT_META.pe.color,
    bgHex: '#F0F9FF',
    portrait: 'champion',
    portraitImage: '/assets/posters/manguberdi.webp',
    secondaryPortraitImage: '/assets/posters/champion.webp',
    chartTitle: 'Sport Qoidalari',
    chartMotif: ['Kuch · Chaqqonlik', 'Olimpiya Shiori'],
  },
  tarbiya: {
    subject: 'tarbiya',
    posterStyle: 'portrait',
    posterTitle: 'Abdulla Avloniy — Odob va Fazilatlar',
    scholarName: 'Abdulla Avloniy',
    years: '1878–1934',
    quote: "«Tarbiya biz uchun yo hayot — yo mamot...»",
    discoveryTitle: "Turkiy Guliston yoxud Axloq · Jadid ma'rifatchisi",
    summaryUz:
      "Abdulla Avloniy — buyuk o'zbek ma'rifatparvari. U «Tarbiya biz uchun yo hayot — yo mamot, yo najot — yo halokat masalasidir» deb ta'kidlagan.",
    badgeLabel: 'TARBIYA • ODOB VA AXLOQ',
    accentHex: SUBJECT_META.tarbiya.color,
    bgHex: '#FFF5F9',
    portrait: 'avloniy',
    portraitImage: '/assets/posters/avloniy.webp',
    chartTitle: 'Go‘zal Fazilatlar',
    chartMotif: ['Hurmat · Halollik', 'Vatanparvarlik'],
  },
  art: {
    subject: 'art',
    posterStyle: 'infographic',
    posterTitle: 'Ranglar Doirasi va Uyg‘unlik',
    scholarName: 'Ranglar Doirasi & Kamoliddin Behzod',
    years: '1455–1535',
    quote: "«Issiq va sovuq ranglar uyg'unligi — san'at siri»",
    discoveryTitle: "Asosiy, hosilaviy ranglar va Sharq miniatyurasi",
    summaryUz:
      "Qizil, sariq va ko'k — asosiy ranglar. Ularni aralashtirib yashil, zarg'aldoq va binafsha ranglar olinadi. Kamoliddin Behzod Sharq miniatyurasining buyuk ustasi bo'lgan.",
    badgeLabel: "TASVIRIY SAN'AT • RANGLAR",
    accentHex: SUBJECT_META.art.color,
    bgHex: '#FAF5FF',
    portrait: 'behzod',
    portraitImage: '/assets/posters/behzod.webp',
    chartTitle: 'Ranglar Doirasi',
    chartMotif: ['Qizil · Sariq · Ko‘k', 'Issiq & Sovuq'],
  },
  tarix: {
    subject: 'tarix',
    posterStyle: 'portrait',
    posterTitle: "Amir Temur va Mirzo Ulug'bek",
    scholarName: "Amir Temur & Mirzo Ulug'bek",
    years: '1336–1449',
    quote: "«Kuch — adolatdadir» · «Ziji Ko'ragoniy»",
    discoveryTitle: "Buyuk saltanat, adolat va Samarqand rasadxonasi",
    summaryUz:
      "Sohibqiron Amir Temur «Kuch — adolatdadir» shiorini ilgari surgan. Nabirasi Mirzo Ulug'bek esa «Ziji Ko'ragoniy» asarida 1018 ta yulduz jadvalini tuzgan.",
    badgeLabel: 'TARIX • BUYUK AJDODLAR',
    accentHex: SUBJECT_META.tarix.color,
    bgHex: '#FFFBEB',
    portrait: 'temur',
    portraitImage: '/assets/posters/temur.webp',
    secondaryPortraitImage: '/assets/posters/ulugbek.webp',
    chartTitle: 'Ziji Ko‘ragoniy',
    chartMotif: ['1018 yulduz jadvali', 'Registon · 1336–1449'],
  },
  cs: {
    subject: 'cs',
    posterStyle: 'infographic',
    posterTitle: 'Algoritm, Ikkilik Kod va Kompyuter',
    scholarName: 'Algoritm & Ikkilik Sanoq (0101)',
    years: 'Kodlash • Mantiq',
    quote: "«Har bir dastur aniq algoritm qadamlaridan iborat»",
    discoveryTitle: "Blok-sxema, 0 va 1 ikkilik kod hamda kompyuter tuzilishi",
    summaryUz:
      "Kompyuterlar barcha ma'lumotni 0 va 1 ikkilik raqamlarida saqlaydi. Al-Xorazmiy algoritm tushunchasini, Ada Lavleys esa dunyodagi ilk dasturni yaratgan.",
    badgeLabel: 'INFORMATIKA • ALGORITM',
    accentHex: SUBJECT_META.cs.color,
    bgHex: '#F6F3FF',
    portrait: 'lovelace',
    portraitImage: '/assets/posters/lovelace.webp',
    secondaryPortraitImage: '/assets/posters/khwarizmi.webp',
    chartTitle: 'Ikkilik Kod & Mantiq',
    chartMotif: ['01011001 · IF / LOOP', 'Algoritm -> Dastur'],
  },
  science: {
    subject: 'science',
    posterStyle: 'infographic',
    posterTitle: 'Quyosh Tizimi va Tabiat Aylanishi',
    scholarName: 'Quyosh Tizimi Sayyoralari',
    years: '8 Sayyora • Ekologiya',
    quote: "«Tabiat — eng buyuk shifokor va muallim»",
    discoveryTitle: "Quyosh atrofidagi sayyoralar va tabiatda suv aylanishi",
    summaryUz:
      "Quyosh tizimida Yer va boshqa sayyoralar Quyosh atrofida aylanadi. Quyosh issiqligi bilan suv bug'lanib bulutga aylanadi va yomg'ir bo'lib Yerga qaytadi.",
    badgeLabel: 'TABIIY FANLAR • KOINOT',
    accentHex: SUBJECT_META.science.color,
    bgHex: '#FFF7F0',
    portrait: 'ibnsino',
    portraitImage: '/assets/posters/ibnsino.webp',
    chartTitle: 'Quyosh Tizimi',
    chartMotif: ['Suv · Havo · Quyosh', '8 Sayyora'],
  },
  technology: {
    subject: 'technology',
    posterStyle: 'infographic',
    posterTitle: "Mexanizmlar, Tishli G'ildiraklar va Ijod",
    scholarName: "Tishli G'ildiraklar & Muhandislik",
    years: 'Mexanika • Loyiha',
    quote: "«Aniq chizma va mehnat — har bir ixtiro asosi»",
    discoveryTitle: "Tishli uzatmalar, oddiy mexanizmlar va Farg'oniy merosi",
    summaryUz:
      "Tishli g'ildiraklar, richag va bloklar harakat hamda kuchni uzatadi. Buyuk olim Ahmad al-Farg'oniy Nil daryosi suv sathini o'lchaydigan mashhur Nilomerni qurgan.",
    badgeLabel: 'TEXNOLOGIYA • MEXANIZM',
    accentHex: SUBJECT_META.technology.color,
    bgHex: '#FEFCE8',
    portrait: 'farghani',
    portraitImage: '/assets/posters/farghani.webp',
    chartTitle: 'Muhandislik Chizmasi',
    chartMotif: ['Nilomer · Asturlob', 'Tishli mexanizmlar'],
  },
  fizika: {
    subject: 'fizika',
    posterStyle: 'infographic',
    posterTitle: "Nyuton Qonunlari, Prizma va Elektr",
    scholarName: "Yorug'lik Prizmasi & Nyuton Qonunlari",
    years: 'Mexanika · Optika',
    quote: "«Kuch massa va tezlanish ko'paytmasiga teng: F = m·a»",
    discoveryTitle: "Yorug'lik spektri, atom tuzilishi va elektr zanjiri",
    summaryUz:
      "Shisha prizma oq nurni kamalakning yetti rangiga ajratadi. Isaak Nyuton harakat qonunlarini kashf etgan, Abu Rayhon Beruniy esa Yer radiusini aniq hisoblagan.",
    badgeLabel: 'FIZIKA • OPTIKA VA KUCH',
    accentHex: SUBJECT_META.fizika.color,
    bgHex: '#F0F9FF',
    portrait: 'newton',
    portraitImage: '/assets/posters/beruniy.webp',
    secondaryPortraitImage: '/assets/posters/newton.webp',
    chartTitle: 'Harakat Qonunlari',
    chartMotif: ['F = m · a', 'E = mc² · v = s / t'],
  },
  kimyo: {
    subject: 'kimyo',
    posterStyle: 'infographic',
    posterTitle: 'Mendeleyev Davriy Jadvali',
    scholarName: 'Kimyoviy Elementlar Davriy Jadvali',
    years: '118 Element • Tajriba',
    quote: "«Tabiatdagi barcha moddalar kimyoviy elementlardan tashkil topgan»",
    discoveryTitle: "Elementlar davriy qonuni, molekulalar va laboratoriya",
    summaryUz:
      "Dmitriy Mendeleyev yaratgan davriy jadvalda har bir kimyoviy element o'z tartib raqami va xossalariga ko'ra joylashtirilgan.",
    badgeLabel: 'KIMYO VA BIOLOGIYA',
    accentHex: SUBJECT_META.kimyo.color,
    bgHex: '#ECFDF5',
    portrait: 'mendeleev',
    portraitImage: '/assets/posters/mendeleev.webp',
    secondaryPortraitImage: '/assets/posters/ibnsino.webp',
    chartTitle: 'Elementlar Jadvali',
    chartMotif: ['H · He · C · N · O', 'Na · Fe · Cu · Au'],
  },
};
