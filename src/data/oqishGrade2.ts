import type { LessonPlan } from './curriculum';

export const OQISH_GRADE_2_LESSONS: LessonPlan[] = [
  {
    subject: 'oqish',
    tier: 'elementary',
    grade: 2,
    oqishGameType: 'proverb_match',
    topicTitle: '1-dars: Vatan va Mehnat haqida maqollar',
    ruleTitle: 'Xalq og‘zaki ijodi — Maqollar hikmati',
    explanation:
      "Maqollar — xalqimizning ko'p asrlik tajribasidan tug'ilgan qisqa va hikmatli so'zlar. Ular bizni Vatanni sevishga, halol mehnat qilishga va ilm olishga o'rgatadi.",
    formulaOrRule: 'Mehnat qilsang — rohat topasan!',
    exampleProblem: '«Ilm — aql ...» maqolini davom ettiring.',
    exampleSolution: '«Ilm — aql chirog‘i.»',
    oqishRounds: [
      {
        kind: 'proverb_match',
        prompt: 'Maqolning ikkinchi yarmini toping:',
        fact: 'Mehnat qilgan odam albatta uning mevasini va rohatini ko‘radi.',
        teacherHint: 'Mehnatning natijasi nima bo‘ladi?',
        proverbData: {
          firstHalf: 'Mehnat qilsang — ...',
          options: ['rohat topasan.', 'uyquga ketasan.', 'vaqtni yo‘qotasan.', 'tez charchaysan.'],
          correctHalf: 'rohat topasan.',
        },
      },
      {
        kind: 'proverb_match',
        prompt: 'Vatan haqidagi maqolni yakunlang:',
        fact: 'O‘z Vatani bor inson doimo baxtli va suyanchli bo‘ladi.',
        teacherHint: 'Vatan bilan bog‘liq eng ezgu tuyg‘uni toping!',
        proverbData: {
          firstHalf: 'Vatani borning — ...',
          options: ['baxti bor.', 'yuki bor.', 'qoroni bor.', 'soati bor.'],
          correctHalf: 'baxti bor.',
        },
      },
      {
        kind: 'proverb_match',
        prompt: 'Bilim haqidagi maqolni to‘ldiring:',
        fact: 'Bilimli odam aql va zakovat bilan ko‘plab mushkul ishlarni hal qiladi.',
        teacherHint: 'Kuch bilan bilim solishtirilgan maqolni eslang!',
        proverbData: {
          firstHalf: 'Bilagi zo‘r birni yiqar, ...',
          options: [
            'bilimi zo‘r mingni yiqar.',
            'tez yugurgan ikkini yiqar.',
            'ko‘p uxlagan hech kimni yiqmas.',
            'baland sakragan uchni yiqar.',
          ],
          correctHalf: 'bilimi zo‘r mingni yiqar.',
        },
      },
      {
        kind: 'proverb_match',
        prompt: 'Ona yurt haqidagi mashhur maqolni yakunlang:',
        fact: 'Har bir inson uchun tug‘ilib o‘sgan o‘z yurti oltin beshikdir.',
        teacherHint: 'Oltin bilan bog‘liq chiroyli iborani tanlang!',
        proverbData: {
          firstHalf: 'O‘zga yurtda shoh bo‘lguncha, ...',
          options: [
            'o‘z yurtingda gado bo‘l.',
            'baland tog‘da mehmon bo‘l.',
            'katta shaharda sayyoh bo‘l.',
            'uzoq dengizda kema bo‘l.',
          ],
          correctHalf: 'o‘z yurtingda gado bo‘l.',
        },
      },
    ],
  },
  {
    subject: 'oqish',
    tier: 'elementary',
    grade: 2,
    oqishGameType: 'story_order',
    topicTitle: '2-dars: Zumrad va Qimmat (Ertak sabog‘i)',
    ruleTitle: 'O‘zbek xalq ertagi — Voqealar tartibi va xulosa',
    explanation:
      "«Zumrad va Qimmat» ertagida mehnatsevar, odobli va shirinso'z Zumrad barcha sinovlardan muvaffaqiyatli o'tib baxtli bo'ladi. Dangasa va qo'pol Qimmat esa o'z xatolaridan saboq oladi.",
    formulaOrRule: 'Odob + Mehnat + Mehribonlik = Baxt va hurmat',
    exampleProblem: 'Sehrgar kampir Zumradga nega qizil sandiq beradi?',
    exampleSolution: 'Chunki Zumrad uyni tozalab, kampirga hurmat ko‘rsatgan edi.',
    oqishRounds: [
      {
        kind: 'story_order',
        prompt: 'Ertak voqealarini to‘g‘ri tartibda bosing (1-dan 4-gacha):',
        fact: 'Zumrad o‘rmonda adashib, chiroyli uychadagi mehribon kampirnikiga borib qoladi.',
        teacherHint: 'Avval Zumradning uydan ketishi, keyin kampir bilan uchrashishini tanlang!',
        storyOrderData: {
          storyExcerpt:
            'Zumrad o‘rmonda adashib qolib, bir chiroyli uychaga duch keldi. U yerda yashovchi kampirning uyini supurib, mazali ovqat pishirib berdi. Kampir xursand bo‘lib, unga qizil sandiq sovg‘a qildi.',
          correctSteps: [
            'Zumrad o‘rmonda yolg‘iz qoldi',
            'Kampirning uyini tozalab yordam berdi',
            'Kampir unga qizil sandiq berdi',
            'Zumrad uyiga baxtli qaytdi',
          ],
        },
      },
      {
        kind: 'comprehension',
        prompt: 'Kampir Zumradga nima uchun eng yaxshi sandiqni tanlashga yordam berdi?',
        fact: 'Zumrad har bir ishni chin dildan, kamtarlik va muloyimlik bilan bajargan edi.',
        teacherHint: 'Zumradning qaysi fazilati kampirga yoqdi?',
        comprehensionData: {
          passage:
            'Kampir Zumraddan so‘radi: «Qizim, qaysi sandiqni olasan?» Zumrad kamtarlik bilan: «Menga kichkina qizil sandiqcha ham bo‘ladi, rahmat buvijon», — deb javob berdi.',
          question: 'Zumradning qaysi fazilati ko‘rindi?',
          options: [
            'Kamtarlik va shirinso‘zlik',
            'Shoshqaloqlik va ochko‘zlik',
            'Dangasalik va qo‘pollik',
            'Qo‘rqoqlik',
          ],
          correctAnswer: 'Kamtarlik va shirinso‘zlik',
        },
      },
      {
        kind: 'story_order',
        prompt: 'Qimmat bilan sodir bo‘lgan voqealarni tartiblang:',
        fact: 'Qimmat hech kimga yordam bermagani va qo‘pol gapirgani uchun mukofot ololmadi.',
        teacherHint: 'Qimmat avval o‘rmonga boradi, oxirida esa xatosini tushunadi.',
        storyOrderData: {
          storyExcerpt:
            'Qimmat ham qizil sandiq olish uchun o‘rmonga bordi. Ammo u kampirga yordam bermadi, injiqlik qildi va oq sandiqni olib ketdi.',
          correctSteps: [
            'Qimmat ham boylik izlab yo‘lga chiqdi',
            'Kampirning ishlariga yordam bermadi',
            'Eng katta oq sandiqni olib ketdi',
            'Xatosini tushunib saboq oldi',
          ],
        },
      },
      {
        kind: 'comprehension',
        prompt: '«Zumrad va Qimmat» ertagining asosiy sabog‘i nima?',
        fact: 'Ertak bizni mehnatsevar, mehribon va odobli bo‘lishga chorlaydi.',
        teacherHint: 'Ertakdan chiqadigan eng to‘g‘ri xulosani belgilang!',
        comprehensionData: {
          passage:
            'Xalq ertaklarida doimo yaxshilik, halol mehnat va shirin muomala g‘alaba qozonadi.',
          question: 'Bu ertakdan qanday xulosa chiqaramiz?',
          options: [
            'Mehnatsevar va odobli inson doimo hurmat va baxt topadi',
            'Kattalarga yordam bermaslik kerak',
            'Faqat qizil rangli sandiq yaxshi bo‘ladi',
            'O‘rmonga yolg‘iz borish kerak',
          ],
          correctAnswer: 'Mehnatsevar va odobli inson doimo hurmat va baxt topadi',
        },
      },
    ],
  },
  {
    subject: 'oqish',
    tier: 'elementary',
    grade: 2,
    oqishGameType: 'poem_rhyme',
    topicTitle: '3-dars: Fasllar va Tabiat she’rlari',
    ruleTitle: 'She’rda qofiya va ohangdoshlik',
    explanation:
      "She'r misralarining oxirida bir-biriga ohangdosh (qofiyadosh) so'zlar keladi. To'g'ri qofiyani topsak, she'r yanada jarangdor va go'zal o'qiladi!",
    formulaOrRule: 'Bahor keldi — lolazor / Qushlar sayrar — beg‘ubor',
    exampleProblem: '«Oppoq qorlar yog‘adi, / Qish bobomiz ...»',
    exampleSolution: '«...keladi» (yog‘adi — keladi qofiyadosh)',
    oqishRounds: [
      {
        kind: 'poem_rhyme',
        prompt: 'Bahor she’ridagi tushib qolgan qofiyadosh so‘zni toping:',
        fact: '«keladi» va «kuladi» so‘zlari bir-biriga ohangdosh qofiya hosil qiladi!',
        teacherHint: '«keladi» so‘ziga ohangdosh so‘zni tanlang.',
        poemData: {
          stanzaLines: [
            'Dalalarga ko‘klam keladi,',
            'Yashil maysa asta unadi.',
            'Quyosh iliq nurin sochganda,',
            'Tabiat ham shoddan ___.',
          ],
          options: ['kuladi', 'uxlaydi', 'muzlaydi', 'tugaydi'],
          correctWord: 'kuladi',
        },
      },
      {
        kind: 'poem_rhyme',
        prompt: 'Yoz fasli haqidagi she’rga mos qofiyani qo‘ying:',
        fact: '«oshadi» va «shoshadi» so‘zlari she’rga chiroyli ritm beradi.',
        teacherHint: '«oshadi» bilan qofiyadosh so‘zni toping!',
        poemData: {
          stanzaLines: [
            'Yozda quyosh tafti oshadi,',
            'Ariqlarda suvlar ___.',
            'Bog‘da pishar shirin giloslar,',
            'Meva terar quvnoq bolalar.',
          ],
          options: ['shoshadi', 'qotadi', 'so‘nadi', 'yog‘adi'],
          correctWord: 'shoshadi',
        },
      },
      {
        kind: 'poem_rhyme',
        prompt: 'Kuzgi tabiat she’rini qofiyadosh so‘z bilan to‘ldiring:',
        fact: '«oltin» va «salqin» so‘zlari kuz fasliga mos qofiya bo‘ladi.',
        teacherHint: '«oltin» so‘ziga qaysi so‘z ohangdosh?',
        poemData: {
          stanzaLines: [
            'Barglar kiyar libosin oltin,',
            'Ertalabda shabada ___.',
            'Dehqon yig‘ar mo‘l-ko‘l hosilin,',
            'Saxiy kuzning ko‘rki naqadar!',
          ],
          options: ['salqin', 'qaynoq', 'qattiq', 'uzun'],
          correctWord: 'salqin',
        },
      },
      {
        kind: 'poem_rhyme',
        prompt: 'Qish haqidagi she’rning oxirgi so‘zini toping:',
        fact: '«yog‘ar» va «boqar» so‘zlari misralarni chiroyli bog‘laydi.',
        teacherHint: '«yog‘ar» bilan ohangdosh so‘zni tanlang!',
        poemData: {
          stanzaLines: [
            'Kumush qorlar osmondan yog‘ar,',
            'Qorbo‘ronda bolalar ___.',
            'Qish o‘yinlari zavqli judayam,',
            'Har yon oppoq, go‘zal bir olam!',
          ],
          options: ['chopar', 'suzar', 'uchar', 'uxlar'],
          correctWord: 'chopar',
        },
      },
    ],
  },
  {
    subject: 'oqish',
    tier: 'elementary',
    grade: 2,
    oqishGameType: 'comprehension',
    topicTitle: '4-dars: Do‘stlik va Odob hikoyasi',
    ruleTitle: 'Matnni tushunib o‘qish va xulosa chiqarish',
    explanation:
      "Chin do'st qiyin vaziyatda do'stini tashlab ketmaydi, xushmuomala bo'ladi va har doim rost gapiradi.",
    formulaOrRule: 'Chin do‘st boshga ish tushganda bilinadi',
    exampleProblem: 'Do‘stingiz qalamini uyda unutsa nima qilasiz?',
    exampleSolution: 'Zaxira qalamimni berib turaman.',
    oqishRounds: [
      {
        kind: 'comprehension',
        prompt: 'Hikoyani diqqat bilan o‘qing va to‘g‘ri javobni tanlang:',
        fact: 'Chin do‘st doimo yordam qo‘lini cho‘zadi va do‘stini xursand qiladi.',
        teacherHint: 'Sardor qanday yo‘l tutdi?',
        comprehensionData: {
          passage:
            'Tanaffusda Jasurning daftari yerga tushib ketdi va sahifalari chang bo‘ldi. Sardor darhol yugurib kelib daftarni ko‘tardi, changini artdi va: «Xafa bo‘lma, do‘stim, hammasi joyida», — dedi.',
          question: 'Sardorning bu ishi nimani ko‘rsatadi?',
          options: [
            'Mehribonlik va chin do‘stlikni',
            'Beparvolikni',
            'Shoshqaloqlikni',
            'Maqtanchoqlikni',
          ],
          correctAnswer: 'Mehribonlik va chin do‘stlikni',
        },
      },
      {
        kind: 'comprehension',
        prompt: 'Odobli o‘quvchi haqidagi matnni o‘qib savolga javob bering:',
        fact: 'Salomlashish va kattalarga joy berish o‘zbek xalqining eng go‘zal odobidir.',
        teacherHint: 'Malika avtobusda qanday odob ko‘rsatdi?',
        comprehensionData: {
          passage:
            'Malika maktabdan qaytayotganda avtobusga qo‘lida og‘ir sumka ushlagan bobo chiqdi. Malika darhol o‘rnidan turib: «Assalomu alaykum, bobojon, marhamat o‘tiring!» — deb joy berdi.',
          question: 'Malika qanday odobli ish qildi?',
          options: [
            'Salom berdi va kattalarga joy bo‘shatdi',
            'Derazadan tashqariga qaradi',
            'Sumkasini o‘rindiqqa qo‘ydi',
            'Hech narsa demadi',
          ],
          correctAnswer: 'Salom berdi va kattalarga joy bo‘shatdi',
        },
      },
      {
        kind: 'comprehension',
        prompt: 'Halollik haqidagi kichik hikoyani o‘qing:',
        fact: 'Rostgo‘ylik va halollik insonni hamisha yuksaltiradi.',
        teacherHint: 'Otabek topib olgan qalamni nima qildi?',
        comprehensionData: {
          passage:
            'Otabek sinf yo‘lagidan chiroyli rangli ruchka topib oldi. U ruchkani sumkasiga solmadi, balki sinf rahbariga olib borib: «Ustoz, kimdir ruchkasini tushirib qoldiribdi», — dedi.',
          question: 'Otabek qanday fazilat egasi?',
          options: [
            'Halol va rostgo‘y',
            'Xotirasi past',
            'Uyalchan',
            'Shoshqaloq',
          ],
          correctAnswer: 'Halol va rostgo‘y',
        },
      },
      {
        kind: 'comprehension',
        prompt: 'Kutubxona odobi haqida savolga javob bering:',
        fact: 'Kutubxonada tinchlik saqlash boshqalarning o‘qishiga xalaqit bermaslik uchun muhim.',
        teacherHint: 'Kutubxonada qanday gaplashish kerak?',
        comprehensionData: {
          passage:
            '2-sinf o‘quvchilari maktab kutubxonasiga kirishdi. U yerda boshqa bolalar diqqat bilan ertak o‘qishayotgan edi. Aziz do‘stiga sekin shivirlab: «Keling, biz ham jim o‘qiylik», — dedi.',
          question: 'Kutubxonada nima uchun sokin bo‘lish kerak?',
          options: [
            'Boshqa kitobxonlarga xalaqit bermaslik uchun',
            'Kitoblar uyquga ketmasligi uchun',
            'Chiroqlar o‘chib qolmasligi uchun',
            'Tanaffus bo‘lmagani uchun',
          ],
          correctAnswer: 'Boshqa kitobxonlarga xalaqit bermaslik uchun',
        },
      },
    ],
  },
  {
    subject: 'oqish',
    tier: 'elementary',
    grade: 2,
    oqishGameType: 'riddle_chest',
    topicTitle: '5-dars: Topishmoqlar sandig‘i',
    ruleTitle: 'O‘zbek xalq topishmoqlari — Zukkolik siri',
    explanation:
      "Topishmoq — narsaning asosiy belgilarini yashirib tasvirlaydigan xalq o'yini. Diqqat bilan o'ylab, tasvirlangan belgilardan javobni topamiz!",
    formulaOrRule: 'Belgi + Tasvir -> Topishmoq javobi',
    exampleProblem: '«Qat-qat qatlama, aqling bo‘lsa tashlama.» Bu nima?',
    exampleSolution: 'Kitob (sahifalari qat-qat, ilm beradi).',
    oqishRounds: [
      {
        kind: 'riddle_chest',
        prompt: 'Sandiqdagi 1-topishmoqni toping:',
        fact: 'Kitobning varaqlari qat-qat bo‘ladi, uni o‘qigan bola bilimli bo‘ladi!',
        teacherHint: 'Qat-qat sahifalari bor ilm manbai nima?',
        riddleData: {
          riddleLines: ['Qat-qat qatlama,', 'Aqling bo‘lsa tashlama.'],
          options: [
            { label: 'Kitob', emoji: '📚' },
            { label: 'Somsa', emoji: '🥟' },
            { label: 'Piyoz', emoji: '🧅' },
            { label: 'Qor', emoji: '❄️' },
          ],
          correctLabel: 'Kitob',
        },
      },
      {
        kind: 'riddle_chest',
        prompt: 'Sandiqdagi 2-topishmoqning javobini belgilang:',
        fact: 'Anor kichik ko‘zada donalari qizil mixchadek tizilgan foydali meva.',
        teacherHint: 'Ichida qizil donachalari to‘la meva qaysi?',
        riddleData: {
          riddleLines: ['Kichkina dekcha,', 'Ichi to‘la mixcha.'],
          options: [
            { label: 'Anor', emoji: '🍎' },
            { label: 'Tarvuz', emoji: '🍉' },
            { label: 'Banan', emoji: '🍌' },
            { label: 'Sabzi', emoji: '🥕' },
          ],
          correctLabel: 'Anor',
        },
      },
      {
        kind: 'riddle_chest',
        prompt: 'Sandiqdagi 3-topishmoqni yeching:',
        fact: 'Daraxt bahor va yozda yashil barg kiyadi, qishda esa barglarini to‘kadi.',
        teacherHint: 'Kuzda bargi tushib, bahorda yana yashil bo‘ladigan narsa nima?',
        riddleData: {
          riddleLines: ['Yozda kiyinadi,', 'Qishda yechinadi.'],
          options: [
            { label: 'Daraxt', emoji: '🌳' },
            { label: 'Quyon', emoji: '🐰' },
            { label: 'Soyabon', emoji: '☂️' },
            { label: 'Soat', emoji: '⏰' },
          ],
          correctLabel: 'Daraxt',
        },
      },
      {
        kind: 'riddle_chest',
        prompt: 'Sandiqdagi 4-topishmoqni toping:',
        fact: 'Soatning oyoqlari yo‘q, lekin millari to‘xtamasdan aylanib vaqtni ko‘rsatadi!',
        teacherHint: '«Chiq-chiq» etib vaqtni sanaydigan buyum qaysi?',
        riddleData: {
          riddleLines: ['Oyog‘i yo‘q yuradi,', 'Vaqt o‘tishin biladi.'],
          options: [
            { label: 'Soat', emoji: '⏰' },
            { label: 'Velosiped', emoji: '🚲' },
            { label: 'Koptok', emoji: '⚽' },
            { label: 'Qush', emoji: '🐦' },
          ],
          correctLabel: 'Soat',
        },
      },
    ],
  },
];
