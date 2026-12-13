import { DifficultyTier } from '../types';

export interface LibraryStoryQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LibraryStory {
  id: string;
  tier: DifficultyTier;
  title: string;
  category: string;
  author: string;
  emoji: string;
  readMinutes: number;
  pages: string[];
  quiz: LibraryStoryQuiz;
}

export const LIBRARY_STORIES: LibraryStory[] = [
  // ==================== 1–4-SINF (ELEMENTARY) ====================
  {
    id: 'story_zumrad_qimmat',
    tier: 'elementary',
    title: 'Zumrad va Qimmat',
    category: "O'zbek xalq ertagi",
    author: 'Xalq og‘zaki ijodi',
    emoji: '🌸',
    readMinutes: 2,
    pages: [
      "Bir bor ekan, bir yo‘q ekan, qadim zamonda mehnatsevar va odobli Zumrad ismli qizaloq yashagan ekan. U har tong erta turib uy ishlariga qarashar, qushlarga don separ va kattalarga hamisha hurmat bilan salom berar ekan.",
      "Bir kuni o‘rmonda adashib qolgan Zumrad sehrgar kampirning kichik uyiga duch kelibdi. Kampir uni sinamoqchi bo‘lib uyini supurishni so‘rabdi. Zumrad chin dildan va chaqqonlik bilan hamma joyni tozalab, gulzorlarga suv quyibdi.",
      "Kampir Zumradning halolligi va mehribonligidan quvonib, unga oltin va javohirlarga to‘la qizil sandiq sovg‘a qilibdi. Qimmat esa dangasaligi va qo‘polligi sababli hech narsasiz qolibdi. Shundan beri odob va halol mehnat har doim mukofot keltirar ekan.",
    ],
    quiz: {
      question: "Nima uchun sehrgar kampir Zumradga qizil sandiqni sovg'a qildi?",
      options: [
        'Zumrad chiroyli qo‘shiq aytgani uchun',
        'Zumrad odobli, halol va mehnatsevar bo‘lgani uchun',
        'Zumrad kampirdan sandiqni so‘rab olgani uchun',
        'Zumrad o‘rmondan gullar terib kelgani uchun',
      ],
      correctIndex: 1,
      explanation:
        'Ertakda Zumrad o‘zining samimiyligi, mehnati va shirinsuxanligi tufayli mukofotga sazovor bo‘ladi.',
    },
  },
  {
    id: 'story_ur_toqmoq',
    tier: 'elementary',
    title: "Ur, to'qmoq!",
    category: "O'zbek xalq ertagi",
    author: 'Xalq og‘zaki ijodi',
    emoji: '🪵',
    readMinutes: 2,
    pages: [
      "Qadimda kambag‘al, ammo ko‘ngli ochiq bir chol yashar ekan. Bir kuni u qo‘riqdan qochib kelayotgan laylakning singan qanotini bog‘lab, tuzatib qo‘yibdi. Minnatdor laylak cholga: «Ochil, dasturxon!» deya uchta sehrli buyumdan birini — sehrli dasturxonni beribdi.",
      "Ammo ochko‘z boy cholning sehrli dasturxonini almashtirib olib qo‘yibdi. Laylak buni bilib qolib, cholga «Qaynar xumcha» va nihoyat «Ur, to‘qmoq!»ni beribdi. Boy xumchani ham o‘g‘irlamoqchi bo‘lganida to‘qmoq adolatni tiklabdi.",
      "Boy qo‘rqqanidan cholning barcha narsalarini qaytarib beribdi va boshqa birovning haqiga ko‘z olaytirmaslikka va’da beribdi. Chol esa halolligi va saxovati bilan barcha qo‘shnilariga yordam berib, farovon yashabdi.",
    ],
    quiz: {
      question: "Chol laylakka qanday yaxshilik qilgani uchun sehrli sovg'alar oldi?",
      options: [
        'Laylakning singan qanotini davolab qo‘ygani uchun',
        'Laylakka yangi uya qurib bergani uchun',
        'Laylakni boyning bog‘idan qutqargani uchun',
        'Laylakka ko‘p bug‘doy bergani uchun',
      ],
      correctIndex: 0,
      explanation:
        'Chol jarohatlangan laylakning qanotini bog‘lab parvarish qilgani uchun yaxshilikka yaxshilik bilan javob oladi.',
    },
  },
  {
    id: 'story_tulki_va_turna',
    tier: 'elementary',
    title: 'Tulki va Turna',
    category: 'Masal-ertak',
    author: 'Xalq og‘zaki ijodi',
    emoji: '🦊',
    readMinutes: 2,
    pages: [
      "Bir kuni ayyor Tulki Turnani mehmonga chaqiribdi. Lekin Tulki juda ayyorlik qilib, mazali bo‘tqani yapaloq tarelkaga suzib qo‘yibdi. Turna uzun tumshug‘i bilan tarelkadan hech narsa yeya olmabdi, Tulki esa hammasini o‘zi yeb qo‘yibdi.",
      "Turna xafa bo‘lmay, ertasi kuni Tulkini o‘z uyiga mehmonga taklif qilibdi. Turna taomni og‘zi tor, bo‘yni uzun ko‘zaga solib dasturxonga qo‘yibdi. Turna bemalol ovqatlanibdi, Tulki esa ko‘za og‘ziga tumshug‘ini sig‘dira olmabdi.",
      "Shunda Tulki o‘z qilmishidan uyalib qolibdi. Turna unga kulimsirab: «Do‘stingizga qanday muomala qilsangiz, o‘zingizga ham shunday javob qaytadi!» deb saboq beribdi.",
    ],
    quiz: {
      question: "Turna taomni nima uchun tor og'izli ko'zaga solib berdi?",
      options: [
        'Uyida boshqa idish bo‘lmagani uchun',
        'Tulkiga kechagi ayyorligining o‘ziga ham yoqmasligini ko‘rsatish uchun',
        'Ko‘zada ovqat tez sovumasligi uchun',
        'Tulki ko‘za ichiga tushib qolishi uchun',
      ],
      correctIndex: 1,
      explanation:
        'Masalning bosh g‘oyasi: kimga qanday munosabatda bo‘lsang, o‘zingga ham shunday muomala qaytadi.',
    },
  },

  // ==================== 5–8-SINF (MIDDLE) ====================
  {
    id: 'story_navoiy_hikmati',
    tier: 'middle',
    title: 'Alisher Navoiyning Hikmati',
    category: 'Tarixiy hikoya',
    author: 'Adabiy meros',
    emoji: '📜',
    readMinutes: 3,
    pages: [
      "Buyuk mutafakkir Alisher Navoiy bolaligidan kitob o‘qishga va ilm o‘rganishga behad qiziqqan. U Hirot madrasalarida tahsil olar ekan, hatto tanaffus paytlarida ham she’rlar yodlar va do‘stlari bilan til go‘zalligi haqida bahslashar edi.",
      "Kunlardan birida shogirdlaridan biri ustozidan: «Insonning eng katta boyligi nimada?» deb so‘rabdi. Navoiy biroz o‘ylab turib: «Odamning qadrini uning libosi emas, balki tilidan chiqqan shirin so‘zi va elga keltirgan foydasi belgilaydi», — deb javob bergan ekan.",
      "Uning mashhur «Tilga e’tibor — elga e’tibor» hikmati bugun ham har bir o‘quvchiga saboqdir. Ona tilimizni asrash, chiroyli va to‘g‘ri so‘zlash — xalqimiz madaniyatiga bo‘lgan hurmat belgisidir.",
    ],
    quiz: {
      question: 'Hikoyada Alisher Navoiy insonning haqiqiy qadrini nima belgilaydi deb aytadi?',
      options: [
        'Qimmatbaho libos va hashamatli saroy',
        'Shirin so‘z, odob va elga keltirgan foyda',
        'Juda tez yugura olish qobiliyati',
        'Faqat ko‘p tanga to‘plash',
      ],
      correctIndex: 1,
      explanation:
        'Navoiy insonning qadr-qimmati chiroyli nutqi, odobi va jamiyatga foyda keltiradigan amallari bilan o‘lchanishini ta’kidlagan.',
    },
  },
  {
    id: 'story_ibn_sino_bemor',
    tier: 'middle',
    title: 'Ibn Sino va Bemor',
    category: 'Ilmiy-tarixiy qissa',
    author: 'Sharq allomalari',
    emoji: '⚕️',
    readMinutes: 3,
    pages: [
      "Buxoroning Afshona qishlog‘ida tug‘ilgan Abu Ali ibn Sino o‘n olti yoshidayoq mashhur tabib sifatida tanilgan. U bemorni davolashda nafaqat dorilarga, balki insonning ruhiy holati va kayfiyatiga ham katta e’tibor bergan.",
      "Bir kuni saroyga juda holsiz va hech narsa yemaydigan yigitni olib kelishibdi. Boshqa tabiblar uni davolay olmabdi. Ibn Sino esa yigitning bilak tomirini ushlab, tinchgina turli shaharlar va mahallalar nomini sanay boshlabdi.",
      "Ma’lum bir mahalla nomi aytilganida yigitning yurak urishi tezlashganini sezgan Ibn Sino kasallikning asl sababini topibdi: yigitning dardi jismoniy emas, sog‘inch va ruhiy tushkunlik ekan. To‘g‘ri tashxis va mehr bilan u tezda sog‘ayib ketibdi.",
    ],
    quiz: {
      question: 'Ibn Sino yigitning kasallik sababini qanday usul yordamida aniqladi?',
      options: [
        'Yigitning yurak urishi (tomiri) o‘zgarishini kuzatib',
        'Yigitga achchiq dori ichirib ko‘rib',
        'Yigitdan yuzta savolga yozma javob olib',
        'Yigitni sovuq suv bilan davolab',
      ],
      correctIndex: 0,
      explanation:
        'Ibn Sino tomir urishining tezligini kuzatish orqali kasallikning ruhiy sababini aniqlashga muvaffaq bo‘lgan.',
    },
  },
  {
    id: 'story_nyuton_olma',
    tier: 'middle',
    title: 'Nyuton va Olma Kashfiyoti',
    category: 'Ilm-fan tarixi',
    author: 'Fizika saboqlari',
    emoji: '🍎',
    readMinutes: 3,
    pages: [
      "1665-yilda yosh olim Isaak Nyuton bog‘da kitob mutolaa qilib o‘tirar ekan, daraxtdan shundoqqina yerga tushgan qizil olmani ko‘rib qoldi. Minglab odamlar olma tushishini ko‘rgan bo‘lsa-da, Nyuton bir savol berdi: «Nega olma yon tomonga yoki tepaga emas, aynan pastga tushdi?»",
      "Shu oddiy kuzatish buyuk fizikani boshlab berdi. Nyuton nafaqat olmani yerga tortadigan kuchni, balki Oyni ham Yer atrofida ushlab turuvchi kuch aynan shu tabiat qonuni ekanini angladi.",
      "U bu qonunni «Butun olam tortishish qonuni» deb atadi. Haqiqiy olim bo‘lish uchun har bir hodisaga qiziqish bilan «Nega?» deb savol bera olish kifoya ekan.",
    ],
    quiz: {
      question: 'Nyutonning olma tushishini kuzatishidan qaysi buyuk ilmiy qonun kashf etilgan?',
      options: [
        'Elektr tokining o‘tkazuvchanlik qonuni',
        'Butun olam tortishish (gravitatsiya) qonuni',
        'Yorug‘lik tezligi doimiyligi qonuni',
        'Suvning bug‘lanish qonuni',
      ],
      correctIndex: 1,
      explanation:
        'Olmaning yerga tushishi haqidagi kuzatuv Nyutonni Butun olam tortishish qonunini kashf etishga olib kelgan.',
    },
  },

  // ==================== 9–11-SINF (HIGH) ====================
  {
    id: 'story_qodiriy_saboq',
    tier: 'high',
    title: 'Abdulla Qodiriy — "O\'tkan kunlar"dan saboq',
    category: "O'zbek adabiyoti",
    author: 'Adabiy tahlil',
    emoji: '🖋️',
    readMinutes: 3,
    pages: [
      "O‘zbek romanchilik maktabining asoschisi Abdulla Qodiriy 1920-yillarda yozgan «O‘tkan kunlar» asari orqali xalqimizning o‘tmishidan saboq chiqarishni maqsad qilgan. Asar qahramoni Otabek ilm-ma’rifatli, halol va vatanparvar shaxs sifatida tasvirlanadi.",
      "Yozuvchi roman muqaddimasida tariximizning eng og‘ir damlari o‘zaro nizolar, jaholat va birlashmaslik oqibatida yuz berganini ochiq ko‘rsatadi. Uning fikricha, jamiyat taraqqiyoti faqat ma’rifat va hamjihatlik orqali ta’minlanadi.",
      "«Moziyga qaytib ish ko‘rish xayrlidir», — deydi Qodiriy. Demak, bugungi yoshlar ham tarixni chuqur o‘rganib, milliy qadriyatlar bilan zamonaviy ilm-fanni uyg‘unlashtirishi zarur.",
    ],
    quiz: {
      question: 'Abdulla Qodiriy "O‘tkan kunlar" asarida qaysi asosiy g‘oyani ilgari suradi?',
      options: [
        'Tarixni unutib, faqat o‘yin-kulgi qilish kerakligini',
        'Tarixdan saboq olish, ma’rifat va hamjihatlik taraqqiyot asosi ekanini',
        'Savdo-sotiq bilan shug‘ullanish kerak emasligini',
        'Chet tillarini o‘rganish befoyda ekanini',
      ],
      correctIndex: 1,
      explanation:
        'Qodiriy o‘tmish xatolaridan saboq chiqarib, xalqni ma’rifat, birlik va adolat sari chorlagan.',
    },
  },
  {
    id: 'story_ulugbek_rasadxona',
    tier: 'high',
    title: "Mirzo Ulug'bek Rasadxonasi",
    category: 'Astronomiya va Tarix',
    author: 'Samarqand ilmiy maktabi',
    emoji: '🔭',
    readMinutes: 3,
    pages: [
      "XV asrda buyuk alloma va davlat arbobi Mirzo Ulug‘bek Samarqandda o‘z davrining eng ulkan astronomik inshooti — rasadxonani qurdirdi. Uning markazida radiusi 40 metrdan oshadigan ulkan marmar sekstant o‘rnatilgan edi.",
      "Ulug‘bek va uning shogirdlari Ali Qushchi, Qozizoda Rumiy bilan birgalikda yillar davomida osmon jismlarini kuzatishdi. Natijada 1018 ta yulduzning aniq koordinatalari kiritilgan «Ziji jadidi Ko‘ragoniy» asari yaratildi.",
      "Eng hayratlanarlisi, Ulug‘bek bir yilning uzunligini zamonaviy atom soatlariga nisbatan bor-yo‘g‘i 58 soniya farq bilan hisoblab chiqqan! Bu o‘rta asrlar ilm-fanining eng yuksak cho‘qqisidir.",
    ],
    quiz: {
      question: "Mirzo Ulug'bekning 1018 ta yulduz joylashuvi jamlangan mashhur asari qanday nomlanadi?",
      options: [
        'Al-jabr val-muqobala',
        'Ziji jadidi Ko‘ragoniy',
        'Tib qonunlari',
        'Qutadg‘u bilig',
      ],
      correctIndex: 1,
      explanation:
        '«Ziji jadidi Ko‘ragoniy» jadval-asari Samarqand rasadxonasida tuzilgan bo‘lib, asrlar davomida dunyo astronomlari uchun asosiy qo‘llanma bo‘lgan.',
    },
  },
  {
    id: 'story_ai_kelajak',
    tier: 'high',
    title: "Sun'iy Intellekt va Kelajak",
    category: 'Axborot texnologiyalari',
    author: 'Zamonaviy fan',
    emoji: '🤖',
    readMinutes: 3,
    pages: [
      "Bugungi kunda sun’iy intellekt (SI) tibbiyotda kasalliklarni erta aniqlashda, qishloq xo‘jaligida hosildorlikni oshirishda va ta’limda har bir o‘quvchiga mos dars tuzishda yordam bermoqda.",
      "Biroq algoritmlar qanchalik tez hisoblamasin, ularda insoniy vijdon, ijodiy tasavvur va axloqiy mas’uliyat yo‘q. Shuning uchun zamonaviy dasturchilar texnologiyalarni faqat ezgulik va xavfsizlik tamoyillariga tayanib yaratishlari shart.",
      "Kelajak kasblarini egallash uchun matematika, mantiq va dasturlash bilan birga tanqidiy fikrlash hamda kitobxonlikni rivojlantirish eng katta ustunlik beradi.",
    ],
    quiz: {
      question: "Maqolaga ko'ra, sun'iy intellekt davrida insonning eng muhim ustunligi nimada?",
      options: [
        'Kompyuterdan tezroq ko‘paytirish jadvalini aytishda',
        'Ijodiy tasavvur, tanqidiy fikrlash va axloqiy mas’uliyatda',
        'Barcha dasturlardan butunlay voz kechishda',
        'Faqat bitta mavzuni yodlab olishda',
      ],
      correctIndex: 1,
      explanation:
        'Algoritmlar hisob-kitobda kuchli bo‘lsa-da, axloqiy qaror qabul qilish, hamdardlik va ijodkorlik insonga xos ustunlikdir.',
    },
  },
];

export const LIBRARY_STORY_BY_ID: Map<string, LibraryStory> = new Map(
  LIBRARY_STORIES.map((s) => [s.id, s])
);
