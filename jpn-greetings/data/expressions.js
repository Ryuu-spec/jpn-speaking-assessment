const CATEGORIES = [
  { id: "greeting",     name: "만나고 헤어질 때 표현" },
  { id: "thanks",       name: "감사 표현" },
  { id: "sorry",        name: "사과 표현" },
  { id: "meal",         name: "식사 표현" },
  { id: "outing",       name: "외출 귀가 표현" },
  { id: "celebration",  name: "축하 표현" },
];

const EXPRESSIONS = [
  {
    id: 1,
    category: "축하 표현",
    subtype: null,
    koreanHint: "생일 축하합니다.",
    bubbleLine1: "おたんじょうび",
    bubbleLine1Kanji: null,
    bubbleLine2: "おめでとうございます。",
    image: "images/celebrate01.png"
  },
  {
    id: 2,
    category: "축하 표현",
    subtype: null,
    koreanHint: "결혼 축하합니다.",
    bubbleLine1: "ごけっこん",
    bubbleLine1Kanji: null,
    bubbleLine2: "おめでとうございます。",
    image: "images/celebrate02.png"
  },
  {
    id: 3,
    category: "축하 표현",
    subtype: null,
    koreanHint: "입학 축하합니다.",
    bubbleLine1: "ごにゅうがく",
    bubbleLine1Kanji: null,
    bubbleLine2: "おめでとうございます。",
    image: "images/celebrate03.png"
  },
  {
    id: 4,
    category: "축하 표현",
    subtype: null,
    koreanHint: "졸업 축하합니다.",
    bubbleLine1: "ごそつぎょう",
    bubbleLine1Kanji: null,
    bubbleLine2: "おめでとうございます。",
    image: "images/celebrate04.png"
  },
  {
    id: 6,
    category: "만나고 헤어질 때 표현",
    subtype: null,
    koreanHint: "(아침) 안녕하세요.",
    bubbleLine1: "おはよう",
    bubbleLine1Kanji: null,
    bubbleLine2: "ございます。",
    image: "images/greeting01.png"
  },
  {
    id: 7,
    category: "만나고 헤어질 때 표현",
    subtype: null,
    koreanHint: "(점심) 안녕하세요.",
    bubbleLine1: "こんにちは",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    image: "images/greeting02.png"
  },
  {
    id: 8,
    category: "만나고 헤어질 때 표현",
    subtype: null,
    koreanHint: "(저녁) 안녕하세요.",
    bubbleLine1: "こんばんは",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    image: "images/greeting03.png"
  },
  {
    id: 9,
    category: "만나고 헤어질 때 표현",
    subtype: null,
    koreanHint: "안녕히 주무세요.",
    bubbleLine1: "おやすみ",
    bubbleLine1Kanji: null,
    bubbleLine2: "なさい。",
    image: "images/greeting04.png"
  },
  {
    id: 10,
    category: "만나고 헤어질 때 표현",
    subtype: null,
    koreanHint: "잘 가.",
    bubbleLine1: "またね",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    altExpressions: ["じゃあね", "また あした"],
    image: "images/greeting05.png"
  },
  {
    id: 11,
    category: "만나고 헤어질 때 표현",
    subtype: null,
    koreanHint: "안녕히 가세요.",
    bubbleLine1: "さようなら",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    image: "images/greeting06.png"
  },
  {
    id: 12,
    category: "외출 귀가 표현",
    subtype: null,
    koreanHint: "다녀오겠습니다.",
    bubbleLine1: "いって きます",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    bubblePosition: "left",
    image: "images/outing01.png"
  },
  {
    id: 13,
    category: "외출 귀가 표현",
    subtype: null,
    koreanHint: "다녀오세요.",
    bubbleLine1: "いって らっしゃい",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    bubblePosition: "right",
    image: "images/outing02.png"
  },
  {
    id: 14,
    category: "외출 귀가 표현",
    subtype: null,
    koreanHint: "다녀왔습니다.",
    bubbleLine1: "ただいま",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    bubblePosition: "left",
    image: "images/outing03.png"
  },
  {
    id: 15,
    category: "외출 귀가 표현",
    subtype: null,
    koreanHint: "다녀오셨어요.",
    bubbleLine1: "おかえりなさい",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    bubblePosition: "right",
    image: "images/outing04.png"
  },
  {
    id: 16,
    category: "감사 표현",
    subtype: "감사",
    koreanHint: "고마워.",
    bubbleLine1: "ありがとう",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    bubblePosition: "left",
    image: "images/thanks01.png"
  },
  {
    id: 17,
    category: "감사 표현",
    subtype: "감사",
    koreanHint: "고맙습니다.",
    bubbleLine1: "ありがとうございます",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    bubblePosition: "left",
    image: "images/thanks02.png"
  },
  {
    id: 18,
    category: "감사 표현",
    subtype: "감사",
    koreanHint: "감사합니다.",
    bubbleLine1: "すみません",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    teacherNote: "すみません은 감사·사과·말 걸 때 세 가지 상황에 다 쓰이는 표현이에요. 학생들에게 이 포인트를 짚어주세요.",
    bubblePosition: "left",
    image: "images/thanks03.png"
  },
  {
    id: 19,
    category: "사과 표현",
    subtype: "사과",
    koreanHint: "미안.",
    bubbleLine1: "ごめん",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    image: "images/sorry01.png"
  },
  {
    id: 20,
    category: "사과 표현",
    subtype: "사과",
    koreanHint: "미안해요.",
    bubbleLine1: "ごめんなさい",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    bubblePosition: "left",
    image: "images/sorry02.png"
  },
  {
    id: 21,
    category: "사과 표현",
    subtype: "사과",
    koreanHint: "죄송합니다.",
    bubbleLine1: "すみません",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    image: "images/sorry03.png"
  },
  {
    id: 22,
    category: "사과 표현",
    subtype: "사과",
    koreanHint: "죄송합니다.",
    bubbleLine1: "すみません",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    image: "images/sorry04.png"
  },
  {
    id: 25,
    category: "사과 표현",
    subtype: "말 걸 때",
    koreanHint: "저기요.",
    bubbleLine1: "すみません",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    teacherNote: "すみません은 사과·감사·말 걸 때 세 가지 상황에 다 쓰이는 표현이에요. 학생들에게 이 포인트를 짚어주세요.",
    bubblePosition: "right",
    image: "images/callout01.png"
  },
  {
    id: 23,
    category: "식사 표현",
    subtype: null,
    koreanHint: "잘 먹겠습니다.",
    bubbleLine1: "いただきます",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    image: "images/meal01.png"
  },
  {
    id: 24,
    category: "식사 표현",
    subtype: null,
    koreanHint: "잘 먹었습니다.",
    bubbleLine1: "ごちそうさまでした",
    bubbleLine1Kanji: null,
    bubbleLine2: "。",
    image: "images/meal02.png"
  }
];
