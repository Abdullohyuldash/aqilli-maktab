import type { LessonPlan } from './curriculum';

export const ART_GRADE_1_LESSONS: LessonPlan[] = [
  // 1-DARS: Chiziqlar, Quyoshcha va rasm asboblari (1–2-mavzular)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'canvas_draw',
    topicTitle: '1-dars: Chiziqlar, Quyoshcha va rasm asboblari (1–2-mavzular)',
    ruleTitle: "Qalam, mo'yqalam va chiziq turlari",
    explanation:
      "Rasm chizish to'g'ri, egri va to'lqinli chiziqlardan boshlanadi. Qalam va sariq bo'yoq bilan porloq Quyoshcha hamda daryo to'lqinlarini chizishni o'rganamiz!",
    formulaOrRule: 'To‘g‘ri chiziq · Egri chiziq · To‘lqinli chiziq',
    exampleProblem: 'Quyosh nurlari qanday chiziqlardan yasaladi?',
    exampleSolution: 'Aylana atrofiga chizilgan to‘g‘ri va uzun nurlardan!',
    artRounds: [
      {
        kind: 'canvas_draw',
        prompt: "Quyoshcha konturi ustidan sariq va to'q sariq nurlar chizing!",
        fact: "Qadimgi rassomlar ham rasmni avval yengil chiziqlar bilan boshlagan!",
        teacherHint: "Sariq rangni tanlab, quyosh doirasi va nurlari ustidan barmoq yoki sichqoncha bilan yuring.",
        canvasData: {
          mode: 'trace_sun',
          guideLabel: 'Quyoshcha va nurlar',
          palette: [
            { id: 'yellow', label: 'Sariq', hex: '#FACC15' },
            { id: 'orange', label: "To'q sariq", hex: '#F97316' },
            { id: 'red', label: 'Qizil', hex: '#EF4444' },
            { id: 'sky', label: 'Moviy', hex: '#38BDF8' },
          ],
          defaultColor: '#FACC15',
          targetStrokes: 6,
          subjectHint: 'Quyoshcha',
        },
      },
      {
        kind: 'canvas_draw',
        prompt: "Endi to'lqinli chiziqlar bilan moviy daryo va kamalak chizing!",
        fact: "To'lqinli chiziqlar suv, shamol va bulutlar harakatini chiroyli ko'rsatadi.",
        teacherHint: "Moviy yoki yashil rangni tanlab, to'lqinli chiziqlar ustidan chizib chiqing.",
        canvasData: {
          mode: 'trace_waves',
          guideLabel: "To'lqinli chiziqlar",
          palette: [
            { id: 'blue', label: "Ko'k", hex: '#2563EB' },
            { id: 'cyan', label: 'Havorang', hex: '#06B6D4' },
            { id: 'purple', label: 'Binafsha', hex: '#8B5CF6' },
            { id: 'green', label: 'Yashil', hex: '#22C55E' },
          ],
          defaultColor: '#06B6D4',
          targetStrokes: 5,
          subjectHint: "To'lqinlar",
        },
      },
    ],
  },

  // 2-DARS: Klyaksografiya, bo'yoq dog'lari va sachratish (3, 11, 28, 32-mavzular)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'canvas_draw',
    topicTitle: "2-dars: Klyaksografiya, bo'yoq dog'lari va sachratish (3, 11, 28, 32-mavzular)",
    ruleTitle: "Sehrli bo'yoq tomchilari va tasavvur",
    explanation:
      "Qog'ozga tushgan rangli bo'yoq tomchilari (klyaksa) gul, kapalak yoki qushchaga o'xshashi mumkin. Sehrli tomchi usuli bilan o'z tasavvuringizdagi rasmni yarating!",
    formulaOrRule: "Tomchi + Sachratish + Tasavvur = Jonli rasm",
    exampleProblem: "Bo'yoq dog'iga ko'z va qanot chizilsa nima hosil bo'ladi?",
    exampleSolution: 'Ajoyib qushcha yoki chiroyli kapalak!',
    artRounds: [
      {
        kind: 'canvas_draw',
        prompt: "Qog'ozga bosib rangli tomchilar tushiring va chiroyli gul yasang!",
        fact: "Klyaksografiya usuli bolalarda ijodiy tasavvur va xayolotni juda tez rivojlantiradi.",
        teacherHint: "Turli ranglarni tanlab, oq qog'ozga kamida 6 marta bosing yoki sachrating.",
        canvasData: {
          mode: 'splatter_art',
          guideLabel: 'Sehrli tomchi — Gul',
          palette: [
            { id: 'pink', label: 'Pushti', hex: '#EC4899' },
            { id: 'yellow', label: 'Sariq', hex: '#FACC15' },
            { id: 'green', label: 'Yashil', hex: '#22C55E' },
            { id: 'purple', label: 'Binafsha', hex: '#9333EA' },
          ],
          defaultColor: '#EC4899',
          targetStrokes: 6,
          subjectHint: 'Gul',
        },
      },
      {
        kind: 'canvas_draw',
        prompt: "Moviy va sariq tomchilarni sachratib quvnoq qushcha chizing!",
        fact: "Mo'yqalam uchidan sachragan tomchilar yomg'ir va yulduzli osmon chizishda ham qo'llaniladi.",
        teacherHint: "Kamida 6 ta rangli tomchi tushiring va keyin «Tayyor!» tugmasini bosing.",
        canvasData: {
          mode: 'splatter_art',
          guideLabel: 'Sehrli tomchi — Qushcha',
          palette: [
            { id: 'sky', label: 'Moviy', hex: '#0EA5E9' },
            { id: 'orange', label: "To'q sariq", hex: '#F97316' },
            { id: 'yellow', label: 'Sariq', hex: '#FACC15' },
            { id: 'rose', label: 'Qizil', hex: '#F43F5E' },
          ],
          defaultColor: '#0EA5E9',
          targetStrokes: 6,
          subjectHint: 'Qushcha',
        },
      },
    ],
  },

  // 3-DARS: Mutanosiblik (Fil va sichqoncha) va Shakllardan rasm (4, 8-mavzular)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'proportion_scale',
    topicTitle: '3-dars: Mutanosiblik (Fil va sichqoncha) va Shakllardan rasm (4, 8-mavzular)',
    ruleTitle: "Katta-kichiklik nisbati va oddiy shakllar",
    explanation:
      "Rasmda katta hayvonlar katta, kichik jonivorlar kichik chizilishi «mutanosiblik» deyiladi. Oddiy uchburchak, kvadrat va doiralarni qo'shib butun uycha yasash mumkin!",
    formulaOrRule: 'Fil (katta) vs Sichqoncha (kichik) · Shakl + Shakl = Rasm',
    exampleProblem: "Uycha tomi qaysi shaklga o'xshaydi?",
    exampleSolution: "Uchburchakka, devori esa kvadratga o'xshaydi!",
    artRounds: [
      {
        kind: 'proportion_scale',
        prompt: "Filni haqiqiy katta, sichqonchani esa kichkina o'lchamga keltiring!",
        fact: "Mutanosiblikka rioya qilinsa, rasm juda tabiiy va tushunarli ko'rinadi.",
        teacherHint: "Fil slayderini o'ngga (75% dan yuqori), sichqoncha slayderini chapga (40% dan past) suring!",
        proportionData: {
          mode: 'animal_scale',
          leftAnimal: {
            emoji: '🐘',
            label: 'Fil',
            initialScale: 45,
            minTarget: 75,
            maxTarget: 100,
          },
          rightAnimal: {
            emoji: '🐭',
            label: 'Sichqoncha',
            initialScale: 75,
            minTarget: 15,
            maxTarget: 40,
          },
        },
      },
      {
        kind: 'proportion_scale',
        prompt: "Geometrik shakllarni joylab chiroyli uycha yig'ing!",
        fact: "Har qanday murakkab rasmni ham oddiy kvadrat, uchburchak va doiralarga bo'lish mumkin.",
        teacherHint: "Avval uycha devorini, keyin tomini, eshigi va derazasini tanlang!",
        proportionData: {
          mode: 'shape_house',
          houseParts: [
            { id: 'wall', label: 'Devor', shapeName: 'Kvadrat', colorHex: '#FDE68A', slotLabel: 'Asosiy devor' },
            { id: 'roof', label: 'Tom', shapeName: 'Uchburchak', colorHex: '#EF4444', slotLabel: 'Uycha tomi' },
            { id: 'door', label: 'Eshik', shapeName: "To'rtburchak", colorHex: '#92400E', slotLabel: 'Kirish eshigi' },
            { id: 'window', label: 'Deraza', shapeName: 'Doira', colorHex: '#38BDF8', slotLabel: 'Yorug‘ deraza' },
          ],
        },
      },
    ],
  },

  // 4-DARS: Iliq, sovuq va kontrast ranglar (5, 10-mavzular)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'color_temp_sort',
    topicTitle: '4-dars: Iliq, sovuq va kontrast ranglar (5, 10-mavzular)',
    ruleTitle: 'Iliq, sovuq ranglar va rang aralashtirish',
    explanation:
      "Quyosh va olovni eslatuvchi qizil, sariq, to'q sariq — iliq ranglar; suv va qorni eslatuvchi ko'k, moviy, binafsha — sovuq ranglardir. Asosiy ranglarni aralashtirib yangi ranglar olish mumkin!",
    formulaOrRule: 'Iliq (☀️): Qizil, Sariq · Sovuq (❄️): Ko‘k, Binafsha',
    exampleProblem: "Ko'k va sariq ranglarni aralashtirsak qanday rang hosil bo'ladi?",
    exampleSolution: "Yashil rang hosil bo'ladi!",
    artRounds: [
      {
        kind: 'color_temp_sort',
        prompt: "Kapalak va mevalarni «Iliq ranglar (☀️)» hamda «Sovuq ranglar (❄️)» savatchasiga ajrating!",
        fact: "Rassomlar yoz va kuzni iliq ranglarda, qish va tunni esa sovuq ranglarda chizadilar.",
        teacherHint: "Qizil, sariq va to'q sariq buyumlarni iliq savatga; ko'k, moviy va binafshani sovuq savatga bosing.",
        colorSortData: {
          mode: 'temp_buckets',
          items: [
            { id: 'sun_lemon', emoji: '🍋', label: 'Sariq limon', colorName: 'Sariq', colorHex: '#FACC15', temp: 'warm' },
            { id: 'blue_butterfly', emoji: '🦋', label: "Ko'k kapalak", colorName: "Ko'k", colorHex: '#2563EB', temp: 'cool' },
            { id: 'red_apple', emoji: '🍎', label: 'Qizil olma', colorName: 'Qizil', colorHex: '#EF4444', temp: 'warm' },
            { id: 'purple_grape', emoji: '🍇', label: 'Binafsha uzum', colorName: 'Binafsha', colorHex: '#7C3AED', temp: 'cool' },
            { id: 'orange_carrot', emoji: '🍊', label: "To'q sariq apelsin", colorName: "To'q sariq", colorHex: '#F97316', temp: 'warm' },
            { id: 'ice_drop', emoji: '💧', label: 'Moviy tomchi', colorName: 'Moviy', colorHex: '#0EA5E9', temp: 'cool' },
          ],
        },
      },
      {
        kind: 'color_temp_sort',
        prompt: 'Asosiy ranglarni aralashtirib hosila ranglarni toping!',
        fact: "Qizil, sariq va ko'k — uch asosiy rang bo'lib, ulardan barcha boshqa tuslar yasaladi.",
        teacherHint: "Ikki rang qo'shilganda qaysi rang chiqishini o'ylab to'g'ri tugmani bosing.",
        colorSortData: {
          mode: 'color_mix',
          mixPuzzles: [
            {
              id: 'mix_orange',
              prompt: "Qizil + Sariq aralashtirilsa qanday rang chiqadi?",
              colorA: { id: 'red', name: 'Qizil', hex: '#EF4444' },
              colorB: { id: 'yellow', name: 'Sariq', hex: '#FACC15' },
              choices: [
                { id: 'orange', name: "To'q sariq", hex: '#F97316', isCorrect: true },
                { id: 'green', name: 'Yashil', hex: '#22C55E', isCorrect: false },
                { id: 'blue', name: "Ko'k", hex: '#2563EB', isCorrect: false },
              ],
            },
            {
              id: 'mix_green',
              prompt: "Ko'k + Sariq aralashtirilsa qanday rang chiqadi?",
              colorA: { id: 'blue', name: "Ko'k", hex: '#2563EB' },
              colorB: { id: 'yellow', name: 'Sariq', hex: '#FACC15' },
              choices: [
                { id: 'purple', name: 'Binafsha', hex: '#9333EA', isCorrect: false },
                { id: 'green', name: 'Yashil', hex: '#22C55E', isCorrect: true },
                { id: 'pink', name: 'Pushti', hex: '#EC4899', isCorrect: false },
              ],
            },
            {
              id: 'mix_purple',
              prompt: "Qizil + Ko'k aralashtirilsa qanday rang chiqadi?",
              colorA: { id: 'red', name: 'Qizil', hex: '#EF4444' },
              colorB: { id: 'blue', name: "Ko'k", hex: '#2563EB' },
              choices: [
                { id: 'yellow', name: 'Sariq', hex: '#FACC15', isCorrect: false },
                { id: 'orange', name: "To'q sariq", hex: '#F97316', isCorrect: false },
                { id: 'purple', name: 'Binafsha', hex: '#9333EA', isCorrect: true },
              ],
            },
          ],
        },
      },
    ],
  },

  // 5-DARS: Barg izlari, daraxt va kuzgi o'rmon (6, 7-mavzular)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'stamp_collage',
    topicTitle: "5-dars: Barg izlari, daraxt va kuzgi o'rmon (6, 7-mavzular)",
    ruleTitle: 'Barg muhri va kuzgi manzara',
    explanation:
      "Kuzda barglar sariq, qizil va yashil ranglarda tovlanadi. Bargni bo'yoqqa botirib qog'ozga bossak, chiroyli daraxt va oltin kuzgi o'rmon hosil bo'ladi!",
    formulaOrRule: 'Shoxlar + Barg muhrlari (🍂 🍁 🍃) = Kuzgi o‘rmon',
    exampleProblem: "Kuzgi daraxt shoxlarini nimalar bilan bezaymiz?",
    exampleSolution: 'Sariq, qizil va yashil barg izlari bilan!',
    artRounds: [
      {
        kind: 'stamp_collage',
        prompt: "Daraxt shoxlariga kuzgi sariq, qizil va yashil barg muhrlarini bosing!",
        fact: "Haqiqiy bargning orqa tomirlariga guash surtib bosilsa, tabiiy barg izi tushadi.",
        teacherHint: "Pastdan barg muhrini tanlab, daraxt shoxlari ustiga kamida 6 marta bosing!",
        stampData: {
          scene: 'autumn_tree',
          stamps: [
            { id: 'leaf_yellow', emoji: '🍂', label: 'Sariq barg', colorHex: '#F59E0B' },
            { id: 'leaf_red', emoji: '🍁', label: 'Qizil barg', colorHex: '#EF4444' },
            { id: 'leaf_green', emoji: '🍃', label: 'Yashil barg', colorHex: '#22C55E' },
          ],
          targetCount: 6,
        },
      },
      {
        kind: 'stamp_collage',
        prompt: "Endi ikkita daraxtni bezab, go'zal kuzgi o'rmon yarating!",
        fact: "Kuz — rassomlar eng sevadigan oltin fasllardan biridir.",
        teacherHint: "Kamida 7 ta barg va kuzgi bezak muhrlarini o'rmon sahnasiga joylashtiring.",
        stampData: {
          scene: 'autumn_forest',
          stamps: [
            { id: 'leaf_red', emoji: '🍁', label: 'Zarang bargi', colorHex: '#DC2626' },
            { id: 'leaf_yellow', emoji: '🍂', label: 'Oltin barg', colorHex: '#EAB308' },
            { id: 'mushroom', emoji: '🍄', label: "Qo'ziqorin", colorHex: '#EA580C' },
            { id: 'acorn', emoji: '🌰', label: "Yong'oqcha", colorHex: '#92400E' },
          ],
          targetCount: 7,
        },
      },
    ],
  },

  // 6-DARS: Geometrik shakllardan yo'lsimon naqsh (9-mavzu)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'ornament_pattern',
    topicTitle: "6-dars: Geometrik shakllardan yo'lsimon naqsh (9-mavzu)",
    ruleTitle: 'Naqshda tartib va takrorlanish',
    explanation:
      "Shakl va ranglarning navbatma-navbat chiroyli takrorlanishi «naqsh» deb ataladi. Tushib qolgan shakl va rangni topib naqsh qatorini to'ldiring!",
    formulaOrRule: 'Doira -> Uchburchak -> Doira -> Uchburchak',
    exampleProblem: "Naqshda qaysi qoida asosiy?",
    exampleSolution: 'Shakllar va ranglar bir xil tartibda almashib keladi!',
    artRounds: [
      {
        kind: 'ornament_pattern',
        prompt: "Yo'lsimon naqshdagi tushib qolgan shaklni toping!",
        fact: "O'zbek milliy lagan va kosalari chetidagi naqshlar ham shu tartibda chiziladi.",
        teacherHint: "Qator boshidan rang va shakllar navbatini diqqat bilan kuzating.",
        patternData: {
          title: '1-naqsh qatori',
          sequence: [
            { shape: 'circle', colorHex: '#EF4444', label: 'Qizil doira' },
            { shape: 'triangle', colorHex: '#FACC15', label: 'Sariq uchburchak' },
            { shape: 'circle', colorHex: '#EF4444', label: 'Qizil doira' },
            { shape: 'triangle', colorHex: '#FACC15', label: 'Sariq uchburchak', missing: true },
            { shape: 'circle', colorHex: '#EF4444', label: 'Qizil doira' },
          ],
          options: [
            { id: 'opt_tri', shape: 'triangle', colorHex: '#FACC15', label: 'Sariq uchburchak', isCorrect: true },
            { id: 'opt_sq', shape: 'square', colorHex: '#2563EB', label: "Ko'k kvadrat", isCorrect: false },
            { id: 'opt_circ', shape: 'circle', colorHex: '#EF4444', label: 'Qizil doira', isCorrect: false },
          ],
        },
      },
      {
        kind: 'ornament_pattern',
        prompt: "Uch shaklli gilam naqshini to'ldiring!",
        fact: "Takrorlanuvchi naqshlar «ritm» yaratadi va ko'zga juda yoqimli ko'rinadi.",
        teacherHint: "Ko'k kvadrat va sariq yulduz orasida qaysi shakl turishi kerak?",
        patternData: {
          title: 'Gilam cheti naqshi',
          sequence: [
            { shape: 'square', colorHex: '#2563EB', label: "Ko'k kvadrat" },
            { shape: 'diamond', colorHex: '#16A34A', label: 'Yashil romb' },
            { shape: 'star', colorHex: '#F59E0B', label: 'Sariq yulduz' },
            { shape: 'square', colorHex: '#2563EB', label: "Ko'k kvadrat" },
            { shape: 'diamond', colorHex: '#16A34A', label: 'Yashil romb', missing: true },
            { shape: 'star', colorHex: '#F59E0B', label: 'Sariq yulduz' },
          ],
          options: [
            { id: 'opt_star', shape: 'star', colorHex: '#F59E0B', label: 'Sariq yulduz', isCorrect: false },
            { id: 'opt_diam', shape: 'diamond', colorHex: '#16A34A', label: 'Yashil romb', isCorrect: true },
            { id: 'opt_tri', shape: 'triangle', colorHex: '#EC4899', label: 'Pushti uchburchak', isCorrect: false },
          ],
        },
      },
      {
        kind: 'ornament_pattern',
        prompt: "Milliy do'ppi naqshining oxirgi elementini joylashtiring!",
        fact: "O'zbek naqqoshligida romb (bodom) shakli juda qadimdan bezak sifatida ishlatiladi.",
        teacherHint: "Ikki ko'k rombdan keyin ikki binafsha doira kelmoqda!",
        patternData: {
          title: "Do'ppi cheti bezagi",
          sequence: [
            { shape: 'diamond', colorHex: '#0284C7', label: "Ko'k romb" },
            { shape: 'diamond', colorHex: '#0284C7', label: "Ko'k romb" },
            { shape: 'circle', colorHex: '#9333EA', label: 'Binafsha doira' },
            { shape: 'circle', colorHex: '#9333EA', label: 'Binafsha doira' },
            { shape: 'diamond', colorHex: '#0284C7', label: "Ko'k romb" },
            { shape: 'diamond', colorHex: '#0284C7', label: "Ko'k romb", missing: true },
          ],
          options: [
            { id: 'opt_circ', shape: 'circle', colorHex: '#9333EA', label: 'Binafsha doira', isCorrect: true },
            { id: 'opt_diam', shape: 'diamond', colorHex: '#0284C7', label: "Ko'k romb", isCorrect: false },
            { id: 'opt_sq', shape: 'square', colorHex: '#EF4444', label: 'Qizil kvadrat', isCorrect: false },
          ],
        },
      },
    ],
  },

  // 7-DARS: Qish suratlari, Qorparcha va Qorbola (12–16-mavzular)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'shape_to_art',
    topicTitle: '7-dars: Qish suratlari, Qorparcha va Qorbola (12–16-mavzular)',
    ruleTitle: 'Doiralar va uchburchakdan Qorbola yasash',
    explanation:
      "Qish manzarasida sovuq havorang va oq ranglar asosiy o'rin tutadi. Uchta oq doira va sabzi burun uchburchakdan quvnoq Qorbola hamda qorparchalar yasaymiz!",
    formulaOrRule: 'Katta doira + O‘rta doira + Kichik doira = Qorbola ⛄',
    exampleProblem: "Qorbolaning eng pastki qismi qanday bo'ladi?",
    exampleSolution: 'Eng katta oq qor shari pastda turadi!',
    artRounds: [
      {
        kind: 'shape_to_art',
        prompt: "Qismlarni to'g'ri tartibda bosib quvnoq Qorbola yig'ing!",
        fact: "Har bir haqiqiy qorparcha olti qirrali bo'lib, ularning ikkitasi bir-biriga sira o'xshamaydi.",
        teacherHint: "Avval katta shar, keyin o'rta shar, kichik bosh, sabzi burun va qalpoqni qo'shing!",
        shapeData: {
          mode: 'snowman_build',
          parts: [
            { id: 'base', emoji: '⚪', label: 'Katta qor shari (pastki)', hint: 'Avval eng katta sharni qo‘ying!' },
            { id: 'body', emoji: '⚪', label: "O'rta qor shari (gavda)", hint: "Endi o'rta qor sharini qo'ying!" },
            { id: 'head', emoji: '😊', label: "Kichik bosh va ko'zlar", hint: 'Endi Qorbolaning boshini qo‘ying!' },
            { id: 'carrot', emoji: '🥕', label: 'Sabzi burun', hint: 'Sabzi burunni taqing!' },
            { id: 'hat', emoji: '🎩', label: 'Qishki qalpoq va sharf', hint: 'Oxirida qalpoqcha kiydiring!' },
          ],
        },
      },
      {
        kind: 'shape_to_art',
        prompt: "Qishki oqshom osmonini qorparchalar va archa bilan bezang!",
        fact: "Qish rasmlarida ko'k, oq va kumushrang tuslar sovuqlik hissini beradi.",
        teacherHint: "Barcha qish bezaklarini navbat bilan tanlab qishki kartinani yakunlang.",
        shapeData: {
          mode: 'winter_scene',
          parts: [
            { id: 'tree', emoji: '🎄', label: 'Yashil archa', hint: 'Avval qishki archani joylashtiring!' },
            { id: 'flake1', emoji: '❄️', label: 'Birinchi qorparcha', hint: 'Osmonga qorparcha qo‘shing!' },
            { id: 'flake2', emoji: '❄️', label: 'Ikkinchi qorparcha', hint: 'Yana bir qorparcha qo‘shing!' },
            { id: 'moon', emoji: '🌙', label: 'Qish oyi', hint: 'Oxirida osmonga oyni joylang!' },
          ],
        },
      },
    ],
  },

  // 8-DARS: Katakchalar bo'ylab rasm: Transport, Svetofor va Qasr (17–19-mavzular)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'pixel_grid',
    topicTitle: "8-dars: Katakchalar bo'ylab rasm: Transport, Svetofor va Qasr (17–19-mavzular)",
    ruleTitle: 'Katakchali daftarda aniq chizish',
    explanation:
      "Katakchali daftarda har bir katakni sanab bo'yasak, tekis va chiroyli rasm chiqadi. Chapdagi namunaga qarab Svetofor, Mashina va Qasrni bo'yang!",
    formulaOrRule: 'Namuna -> Kataklarni sanash -> Bo‘yash = Aniq rasm',
    exampleProblem: 'Svetoforda necha xil chiroq bor?',
    exampleSolution: "Qizil (to'xta), sariq (tayyorlan) va yashil (yur)!",
    artRounds: [
      {
        kind: 'pixel_grid',
        prompt: '1-topshiriq: Namuna bo‘yicha Svetofor rasmini kataklarga chizing!',
        fact: "Katakchalar bo'ylab chizish qo'lni tekis yuritish va sanashni mustahkamlaydi.",
        teacherHint: "Palitradan rangni tanlab, chapdagi namuna kataklariga mos kataklarni bosing.",
        pixelData: {
          title: 'Svetofor',
          gridSize: 8,
          palette: [
            { id: 'g', label: 'Kulrang', hex: '#334155' },
            { id: 'r', label: 'Qizil', hex: '#EF4444' },
            { id: 'y', label: 'Sariq', hex: '#FACC15' },
            { id: 'v', label: 'Yashil', hex: '#22C55E' },
          ],
          targetGrid: [
            ['', '', 'g', 'g', 'g', 'g', '', ''],
            ['', '', 'g', 'r', 'r', 'g', '', ''],
            ['', '', 'g', 'y', 'y', 'g', '', ''],
            ['', '', 'g', 'v', 'v', 'g', '', ''],
            ['', '', 'g', 'g', 'g', 'g', '', ''],
            ['', '', '', 'g', 'g', '', '', ''],
            ['', '', '', 'g', 'g', '', '', ''],
            ['', '', 'g', 'g', 'g', 'g', '', ''],
          ],
        },
      },
      {
        kind: 'pixel_grid',
        prompt: '2-topshiriq: Namuna bo‘yicha Tezkor Mashina chizing!',
        fact: "Zamonaviy kompyuter o'yinlaridagi «piksel-art» rasmlari ham xuddi shunday kataklardan yasaladi.",
        teacherHint: "Ko'k kuzov, havorang oyna, sariq chiroq va qora g'ildiraklarni joylashtiring.",
        pixelData: {
          title: 'Mashina',
          gridSize: 8,
          palette: [
            { id: 'b', label: "Ko'k", hex: '#2563EB' },
            { id: 'c', label: 'Oyna', hex: '#38BDF8' },
            { id: 'y', label: 'Chiroq', hex: '#FACC15' },
            { id: 'k', label: 'Qora', hex: '#1E293B' },
          ],
          targetGrid: [
            ['', '', '', '', '', '', '', ''],
            ['', '', 'b', 'b', 'b', 'b', '', ''],
            ['', 'b', 'c', 'c', 'c', 'c', 'b', ''],
            ['b', 'b', 'b', 'b', 'b', 'b', 'b', 'y'],
            ['b', 'b', 'b', 'b', 'b', 'b', 'b', 'b'],
            ['', 'k', '', '', '', '', 'k', ''],
            ['', '', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', ''],
          ],
        },
      },
      {
        kind: 'pixel_grid',
        prompt: '3-topshiriq: Namuna bo‘yicha Ertaklar Qasri rasmini chizing!',
        fact: "Me'morlar binolarni loyihalashda ham katakli chizmalardan foydalanadilar.",
        teacherHint: "Avval qizil minora tomlarini, so'ng sariq devor va jigarrang darvozani bo'yang.",
        pixelData: {
          title: 'Qasr',
          gridSize: 8,
          palette: [
            { id: 'r', label: 'Qizil tom', hex: '#DC2626' },
            { id: 'y', label: 'Oltin devor', hex: '#F59E0B' },
            { id: 'm', label: 'Darvoza', hex: '#78350F' },
          ],
          targetGrid: [
            ['', 'r', '', '', '', '', 'r', ''],
            ['r', 'r', 'r', '', '', 'r', 'r', 'r'],
            ['', 'y', '', 'r', 'r', '', 'y', ''],
            ['', 'y', 'y', 'y', 'y', 'y', 'y', ''],
            ['', 'y', 'y', 'y', 'y', 'y', 'y', ''],
            ['', 'y', 'y', 'm', 'm', 'y', 'y', ''],
            ['', 'y', 'y', 'm', 'm', 'y', 'y', ''],
            ['', 'y', 'y', 'm', 'm', 'y', 'y', ''],
          ],
        },
      },
    ],
  },

  // 9-DARS: Kaft izi, Gullagan novda va Bahor qushlari (20–25, 29–31-mavzular)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'stamp_collage',
    topicTitle: '9-dars: Kaft izi, Gullagan novda va Bahor qushlari (20–25, 29–31-mavzular)',
    ruleTitle: 'Bahor gullari va kaft izidan qush yasash',
    explanation:
      "Bahorda daraxt novdalari lola, nastarin va olcha gullari bilan bezanadi, qaldirg'ochlar uchib keladi. Kaft izimizdan esa rang-barang xo'rozcha va qushlar yasashimiz mumkin!",
    formulaOrRule: 'Novda + Lola/Nastarin + Qaldirg‘och = Bahor manzarasi',
    exampleProblem: "O'z kaft izimizdan qanday rasm yasash mumkin?",
    exampleSolution: "Barmoqlar — qush pati, bosh barmoq esa qushning boshi bo'ladi!",
    artRounds: [
      {
        kind: 'stamp_collage',
        prompt: "Bahor novdasiga lola, gullar va qaldirg'och muhrlarini joylashtiring!",
        fact: "Bahorda tabiat uyg'onadi, gullar ochilib hamma yoq yashil va pushti tusga kiradi.",
        teacherHint: "Lola, pushti gul va qaldirg'och muhrlarini tanlab, novdalar ustiga kamida 6 marta bosing.",
        stampData: {
          scene: 'spring_branch',
          stamps: [
            { id: 'tulip', emoji: '🌷', label: 'Lola', colorHex: '#E11D48' },
            { id: 'blossom', emoji: '🌸', label: 'Bahor guli', colorHex: '#EC4899' },
            { id: 'hibiscus', emoji: '🌺', label: 'Nastarin', colorHex: '#A855F7' },
            { id: 'swallow', emoji: '🐦', label: "Qaldirg'och", colorHex: '#0284C7' },
          ],
          targetCount: 6,
        },
      },
      {
        kind: 'stamp_collage',
        prompt: "Kaft izi ustiga rangli patlar va xo'rozcha bezaklarini bosib jonlantiring!",
        fact: "Kaft izi bilan chizish bolalarning qo'l motorikasini va ijodiy fikrlashini rivojlantiradi.",
        teacherHint: "Kaft barmoqlari uchiga kamida 6 ta rangli pat va gul muhrlarini bosing!",
        stampData: {
          scene: 'handprint_bird',
          stamps: [
            { id: 'rooster', emoji: '🐓', label: "Xo'rozcha", colorHex: '#DC2626' },
            { id: 'feather_gold', emoji: '✨', label: 'Zarhal pat', colorHex: '#F59E0B' },
            { id: 'flower', emoji: '🌼', label: 'Moychechak', colorHex: '#EAB308' },
            { id: 'leaf', emoji: '🌿', label: 'Yashil barg', colorHex: '#16A34A' },
          ],
          targetCount: 6,
        },
      },
    ],
  },

  // 10-DARS: Koinotga parvoz va Monotipiya — Kitcha rasmi (26–27, 33-mavzular)
  {
    subject: 'art',
    tier: 'elementary',
    grade: 1,
    artGameType: 'symmetry_mirror',
    topicTitle: '10-dars: Koinotga parvoz va Monotipiya — Kitcha rasmi (26–27, 33-mavzular)',
    ruleTitle: 'Ko‘zgu (Monotipiya) va simmetriya',
    explanation:
      "Qog'ozning bir tomoniga rasm chizib ikkiga buklasak, ikkinchi tomonda ham bir xil simmetrik aks tushadi. Ko'zgu taxtasida Kitcha kapalak va koinot raketasini chizamiz!",
    formulaOrRule: 'Chap tomon = O‘ng tomon (Simmetrik ko‘zgu)',
    exampleProblem: 'Kapalakning ikki qanoti qanday bo‘ladi?',
    exampleSolution: 'Bir-biriga teng va simmetrik ko‘rinishda bo‘ladi!',
    artRounds: [
      {
        kind: 'symmetry_mirror',
        prompt: "Ko'zgu taxtasining chap tomoniga chizing — o'ng tomonida simmetrik Kitcha kapalak hosil bo'ladi!",
        fact: "«Monotipiya» yunonchadan «bitta iz» degan ma'noni bildirib, ajoyib simmetrik rasmlar yaratadi.",
        teacherHint: "Chap tomondagi kapalak qanoti konturi ustidan chizing, o'ng qanot o'zi paydo bo'ladi!",
        mirrorData: {
          mode: 'butterfly',
          guideTitle: 'Monotipiya — Kitcha kapalak',
          palette: [
            { id: 'purple', label: 'Binafsha', hex: '#9333EA' },
            { id: 'pink', label: 'Pushti', hex: '#EC4899' },
            { id: 'amber', label: 'Oltin', hex: '#F59E0B' },
            { id: 'sky', label: 'Moviy', hex: '#0EA5E9' },
          ],
          defaultColor: '#9333EA',
          targetStrokes: 4,
        },
      },
      {
        kind: 'symmetry_mirror',
        prompt: "Endi chap tomonga chizib, koinotga uchadigan simmetrik Raketa yarating!",
        fact: "Raketalar ham muvozanatli uchishi uchun ikki tomoni bir xil simmetrik qilib quriladi.",
        teacherHint: "O'rtadagi chiziqning chap tomoniga raketa qanoti va olovini chizing!",
        mirrorData: {
          mode: 'rocket',
          guideTitle: 'Koinotga parvoz — Simmetrik raketa',
          palette: [
            { id: 'blue', label: "Ko'k", hex: '#2563EB' },
            { id: 'red', label: 'Qizil', hex: '#EF4444' },
            { id: 'yellow', label: 'Sariq', hex: '#FACC15' },
            { id: 'cyan', label: 'Moviy', hex: '#06B6D4' },
          ],
          defaultColor: '#2563EB',
          targetStrokes: 4,
        },
      },
    ],
  },
];
