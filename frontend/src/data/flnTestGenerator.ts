export interface FlnTestQuestion {
  id: string;
  topicGu: string;
  topicEn: string;
  passageGu?: string;
  passageEn?: string;
  questionGu: string;
  questionEn: string;
  optionsGu: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationGu: string;
  explanationEn: string;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildNumericOptions(correct: number, deltas: number[]): { options: string[]; correctIndex: number } {
  const set = new Set<number>([correct]);
  for (const d of deltas) {
    const candidate = correct + d;
    if (candidate > 0) set.add(candidate);
    if (set.size === 4) break;
  }
  let offset = 1;
  while (set.size < 4) {
    set.add(correct + offset * 10);
    offset++;
  }
  const shuffled = shuffle(Array.from(set));
  return {
    options: shuffled.map(String),
    correctIndex: shuffled.indexOf(correct),
  };
}

const STATIC_LITERACY_BANK: Omit<FlnTestQuestion, 'id'>[] = [
  {
    topicGu: 'શબ્દ અને વાક્ય (વાંચન)',
    topicEn: 'Words & Sentences',
    questionGu: 'નીચેનામાંથી કયો શબ્દ "ખેડૂત" સાથે જોડાયેલા વાક્યમાં આવે છે?',
    questionEn: 'Which tool is used by a farmer in "ખેડૂત હળ ચલાવે છે"?',
    optionsGu: ['હળ', 'ટેબલ', 'ચમચી', 'પેન'],
    optionsEn: ['Plough (હળ)', 'Table', 'Spoon', 'Pen'],
    correctIndex: 0,
    explanationGu: 'વાક્ય "ખેડૂત હળ ચલાવે છે" મુજબ ખેડૂત ખેતરમાં હળ ચલાવે છે.',
    explanationEn: 'In the workbook sentence, the farmer uses a plough (હળ).',
  },
  {
    topicGu: 'જ્ઞાનેન્દ્રિયો (વાંચન)',
    topicEn: 'Sense Organs',
    questionGu: 'આપણી પાંચ જ્ઞાનેન્દ્રિયો કઈ કઈ છે?',
    questionEn: 'Which set lists all five sense organs from the workbook?',
    optionsGu: [
      'આંખ, કાન, નાક, જીભ, ત્વચા',
      'હાથ, પગ, માથું, પેટ, પીઠ',
      'આંખ, હાથ, દાંત, વાળ, નખ',
      'કાન, ગળું, ખભો, ઘૂંટણ, પગ',
    ],
    optionsEn: [
      'Eyes, Ears, Nose, Tongue, Skin',
      'Hands, Legs, Head, Stomach, Back',
      'Eyes, Hands, Teeth, Hair, Nails',
      'Ears, Neck, Shoulder, Knee, Foot',
    ],
    correctIndex: 0,
    explanationGu: 'આંખ, કાન, નાક, જીભ અને ત્વચા એ પાંચ જ્ઞાનેન્દ્રિયો છે.',
    explanationEn: 'Eyes, ears, nose, tongue, and skin are our five sense organs.',
  },
  {
    topicGu: 'જોડાક્ષર અને જ્ઞાન',
    topicEn: 'Conjunct Words & Shapes',
    questionGu: 'ષટ્કોણને કેટલા ખૂણા હોય છે?',
    questionEn: 'How many corners (angles) does a hexagon (ષટ્કોણ) have?',
    optionsGu: ['4', '5', '6', '8'],
    optionsEn: ['4', '5', '6', '8'],
    correctIndex: 2,
    explanationGu: 'ષટ્કોણને 6 ખૂણા હોય છે.',
    explanationEn: 'A hexagon (ષટ્કોણ) has 6 corners.',
  },
  {
    topicGu: 'વાર્તા સમજ',
    topicEn: 'Story Comprehension',
    passageGu: 'એક કાગડો હતો. કાગડાને એક પૂરી મળી. શિયાળે કાગડાના વખાણ કર્યા અને ગીત ગાવા કહ્યું. કાગડાએ મોં ખોલ્યું એટલે પૂરી નીચે પડી ગઈ અને શિયાળ પૂરી લઈ જતું રહ્યું.',
    passageEn: 'A crow found a puri. The fox praised the crow and asked it to sing. When the crow opened its beak to sing, the puri fell down and the fox took it away.',
    questionGu: 'કાગડાએ ગીત ગાવા માટે મોં ખોલ્યું ત્યારે શું થયું?',
    questionEn: 'What happened when the crow opened its mouth to sing?',
    optionsGu: [
      'પૂરી નીચે પડી ગઈ અને શિયાળ લઈ ગયું',
      'કાગડાને બીજી પૂરી મળી',
      'શિયાળ નાચીને જતું રહ્યું',
      'પૂરી ઝાડ પર અટકી ગઈ',
    ],
    optionsEn: [
      'The puri fell down and the fox took it',
      'The crow found another puri',
      'The fox danced and left',
      'The puri got stuck on the tree',
    ],
    correctIndex: 0,
    explanationGu: 'મોં ખોલતા જ પૂરી નીચે પડી ગઈ અને ચાલાક શિયાળ તે લઈ ગયું.',
    explanationEn: 'As soon as the crow opened its beak, the puri fell and the fox ran off with it.',
  },
  {
    topicGu: 'કવિતા સમજ',
    topicEn: 'Poem Comprehension',
    passageGu: 'દાદાનો ડંગોરો લીધો, તેનો તો મેં ઘોડો કીધો, ઘોડો ચાલે રૂમઝૂમ, ધરતી ધ્રૂજે ધમધમ.',
    passageEn: 'I took Grandpa’s walking stick (ડંગોરો) and made a horse out of it; the horse trots rumzhum and the earth shakes dhamdham.',
    questionGu: 'બાળકે દાદાના ડંગોરામાંથી શું બનાવ્યું?',
    questionEn: 'What did the child make out of Grandpa’s walking stick?',
    optionsGu: ['ઘોડો', 'હાથી', 'ગાડી', 'પતંગિયું'],
    optionsEn: ['A horse', 'An elephant', 'A cart', 'A butterfly'],
    correctIndex: 0,
    explanationGu: 'કવિતા મુજબ બાળકે દાદાના ડંગોરામાંથી ઘોડો બનાવ્યો.',
    explanationEn: 'In the poem, the child turned the stick into a pretend horse.',
  },
  {
    topicGu: 'વાર્તા સમજ',
    topicEn: 'Moral Story',
    passageGu: 'શિયાળામાં હંસે ઠંડીમાં ધ્રૂજતા ઉંદરને પોતાની પાંખ નીચે હૂંફ આપી, પણ ઉંદરે હંસની પાંખ કાતરી નાખી.',
    passageEn: 'In winter, a swan sheltered a shivering mouse under its wing, but the mouse chewed the swan’s wing.',
    questionGu: 'હંસે ઉંદરને બીજી વાર કેમ મદદ ન કરી?',
    questionEn: 'Why did the swan refuse to help the mouse the second time?',
    optionsGu: [
      'કારણ કે પહેલી વાર ઉંદરે હંસની પાંખ કાતરી નાખી હતી',
      'કારણ કે હંસ ઉંદરને ઓળખતો નહોતો',
      'કારણ કે ઉનાળો આવી ગયો હતો',
      'કારણ કે ઉંદરે ખાવાનું માંગ્યું હતું',
    ],
    optionsEn: [
      'Because the mouse had chewed the swan’s wing earlier',
      'Because the swan did not recognize the mouse',
      'Because summer had arrived',
      'Because the mouse asked for food',
    ],
    correctIndex: 0,
    explanationGu: 'કરો તેવું ભોગવો — ઉંદરે ઉપકારનો બદલો અપકારથી આપ્યો હતો.',
    explanationEn: 'As you sow, so shall you reap — the mouse had harmed the swan after being helped.',
  },
  {
    topicGu: 'શ્રાવણ અને ઋતુ',
    topicEn: 'Seasons & Vocabulary',
    questionGu: 'કાર્યપોથીના વાક્ય મુજબ કયા મહિનામાં વરસાદ પડે છે?',
    questionEn: 'According to the workbook sentence, in which month does it rain?',
    optionsGu: ['શ્રાવણ', 'પોષ', 'મહા', 'ફાગણ'],
    optionsEn: ['Shravan (શ્રાવણ)', 'Posh', 'Maha', 'Fagan'],
    correctIndex: 0,
    explanationGu: 'વાક્ય "શ્રાવણ મહિનામાં વરસાદ પડે છે." મુજબ સાચો જવાબ શ્રાવણ છે.',
    explanationEn: 'The workbook sentence states: "શ્રાવણ મહિનામાં વરસાદ પડે છે."',
  },
  {
    topicGu: 'વિજ્ઞાપન (વાંચન)',
    topicEn: 'Advertisements',
    questionGu: 'વિજ્ઞાપનનો મુખ્ય હેતુ શું છે?',
    questionEn: 'What is the main purpose of an advertisement (વિજ્ઞાપન)?',
    optionsGu: [
      'લોકોને જરૂરી માહિતી આપવી અને લોકજાગૃતિ કરવી',
      'માત્ર ચિત્રો દોરવા',
      'રમત રમવી',
      'ગણિતના દાખલા ગણવા',
    ],
    optionsEn: [
      'To share important information and raise public awareness',
      'Only to draw pictures',
      'To play games',
      'To solve math sums',
    ],
    correctIndex: 0,
    explanationGu: 'વિજ્ઞાપન દ્વારા લોકોને જરૂરી માહિતી અને લોકજાગૃતિ આપી શકાય છે.',
    explanationEn: 'Advertisements inform people and create public awareness.',
  },
];

function generateSmallestOrLargestQuestion(idx: number): FlnTestQuestion {
  const isSmallest = Math.random() < 0.5;
  const nums = new Set<number>();
  while (nums.size < 4) {
    nums.add(randInt(120, 9800));
  }
  const arr = Array.from(nums);
  const target = isSmallest ? Math.min(...arr) : Math.max(...arr);
  const options = arr.map(String);

  return {
    id: `gen-${idx}-minmax`,
    topicGu: 'સંખ્યા તુલના',
    topicEn: 'Number Comparison',
    questionGu: isSmallest
      ? `આપેલ સંખ્યાઓમાંથી સૌથી નાની સંખ્યા કઈ છે? (${arr.slice(0, 3).join(', ')})`
      : `આપેલ સંખ્યાઓમાંથી સૌથી મોટી સંખ્યા કઈ છે? (${arr.slice(0, 3).join(', ')})`,
    questionEn: isSmallest
      ? `Which is the SMALLEST number among these?`
      : `Which is the LARGEST number among these?`,
    optionsGu: options,
    optionsEn: options,
    correctIndex: arr.indexOf(target),
    explanationGu: isSmallest
      ? `આપેલ સંખ્યાઓમાં ${target} સૌથી નાની સંખ્યા છે.`
      : `આપેલ સંખ્યાઓમાં ${target} સૌથી મોટી સંખ્યા છે.`,
    explanationEn: isSmallest
      ? `${target} is the smallest number among the options.`
      : `${target} is the largest number among the options.`,
  };
}

function generateBeforeAfterBetweenQuestion(idx: number): FlnTestQuestion {
  const mode = randInt(0, 2);
  const base = randInt(200, 8900);
  if (mode === 0) {
    const correct = base - 1;
    const { options, correctIndex } = buildNumericOptions(correct, [-10, 1, 2]);
    return {
      id: `gen-${idx}-before`,
      topicGu: 'તરત પહેલાની સંખ્યા',
      topicEn: 'Number Just Before',
      questionGu: `${base} ની તરત પહેલાની સંખ્યા કઈ છે?`,
      questionEn: `Which number comes just BEFORE ${base}?`,
      optionsGu: options,
      optionsEn: options,
      correctIndex,
      explanationGu: `${base} − 1 = ${correct}.`,
      explanationEn: `${base} − 1 = ${correct}.`,
    };
  }
  if (mode === 1) {
    const correct = base + 1;
    const { options, correctIndex } = buildNumericOptions(correct, [-1, 10, 2]);
    return {
      id: `gen-${idx}-after`,
      topicGu: 'તરત પછીની સંખ્યા',
      topicEn: 'Number Just After',
      questionGu: `${base} ની તરત પછીની સંખ્યા કઈ છે?`,
      questionEn: `Which number comes just AFTER ${base}?`,
      optionsGu: options,
      optionsEn: options,
      correctIndex,
      explanationGu: `${base} + 1 = ${correct}.`,
      explanationEn: `${base} + 1 = ${correct}.`,
    };
  }
  const correct = base + 1;
  const { options, correctIndex } = buildNumericOptions(correct, [-1, 2, 10]);
  return {
    id: `gen-${idx}-between`,
    topicGu: 'વચ્ચેની સંખ્યા',
    topicEn: 'Number Between',
    questionGu: `${base} અને ${base + 2} ની વચ્ચેની સંખ્યા કઈ છે?`,
    questionEn: `Which number lies BETWEEN ${base} and ${base + 2}?`,
    optionsGu: options,
    optionsEn: options,
    correctIndex,
    explanationGu: `${base}, ${correct}, ${base + 2} ક્રમમાં આવે છે.`,
    explanationEn: `${correct} comes directly between ${base} and ${base + 2}.`,
  };
}

function generatePlaceValueQuestion(idx: number): FlnTestQuestion {
  const th = randInt(1, 9);
  const hu = randInt(1, 9);
  const te = randInt(1, 9);
  const on = randInt(1, 9);
  const num = th * 1000 + hu * 100 + te * 10 + on;
  const placeChoice = randInt(0, 2);

  let digit = th;
  let value = th * 1000;
  if (placeChoice === 1) {
    digit = hu;
    value = hu * 100;
  } else if (placeChoice === 2) {
    digit = te;
    value = te * 10;
  }

  // Ensure chosen digit is unique in num so question is unambiguous
  const digits = [th, hu, te, on];
  const uniqueCheck = digits.filter((d) => d === digit).length === 1;
  if (!uniqueCheck) {
    // Fallback to unambiguous expanded form
    const { options, correctIndex } = buildNumericOptions(num, [100, -100, 10]);
    return {
      id: `gen-${idx}-expand`,
      topicGu: 'વિસ્તાર પરથી સંખ્યા',
      topicEn: 'Expanded Form',
      questionGu: `${th} હજાર ${hu} સો ${te} દશક ${on} એકમ = કઈ સંખ્યા?`,
      questionEn: `What number is ${th} Thousands + ${hu} Hundreds + ${te} Tens + ${on} Ones?`,
      optionsGu: options,
      optionsEn: options,
      correctIndex,
      explanationGu: `${th}000 + ${hu}00 + ${te}0 + ${on} = ${num}.`,
      explanationEn: `${th}000 + ${hu}00 + ${te}0 + ${on} = ${num}.`,
    };
  }

  const { options, correctIndex } = buildNumericOptions(value, [digit, digit * 10, digit * 1000]);
  return {
    id: `gen-${idx}-pv`,
    topicGu: 'સ્થાનકિંમત',
    topicEn: 'Place Value',
    questionGu: `${num} માં ${digit} ની સ્થાનકિંમત કેટલી થાય?`,
    questionEn: `What is the place value of ${digit} in ${num}?`,
    optionsGu: options,
    optionsEn: options,
    correctIndex,
    explanationGu: `${num} માં ${digit} ની સ્થાનકિંમત ${value} છે.`,
    explanationEn: `In ${num}, the place value of ${digit} is ${value}.`,
  };
}

function generateOddEvenQuestion(idx: number): FlnTestQuestion {
  const findOdd = Math.random() < 0.5;
  const evens = Array.from({ length: 4 }, () => randInt(100, 4900) * 2);
  const odds = Array.from({ length: 4 }, () => randInt(100, 4900) * 2 + 1);

  if (findOdd) {
    const target = odds[0];
    const items = shuffle([target, evens[0], evens[1], evens[2]]);
    return {
      id: `gen-${idx}-odd`,
      topicGu: 'એકી-બેકી સંખ્યા',
      topicEn: 'Odd & Even Numbers',
      questionGu: 'નીચેનામાંથી કઈ સંખ્યા એકી (Odd) છે?',
      questionEn: 'Which of the following is an ODD number?',
      optionsGu: items.map(String),
      optionsEn: items.map(String),
      correctIndex: items.indexOf(target),
      explanationGu: `${target} નો એકમનો અંક ${target % 10} હોવાથી તે એકી સંખ્યા છે.`,
      explanationEn: `${target} ends in ${target % 10}, so it is an odd number.`,
    };
  }

  const target = evens[0];
  const items = shuffle([target, odds[0], odds[1], odds[2]]);
  return {
    id: `gen-${idx}-even`,
    topicGu: 'એકી-બેકી સંખ્યા',
    topicEn: 'Odd & Even Numbers',
    questionGu: 'નીચેનામાંથી કઈ સંખ્યા બેકી (Even) છે?',
    questionEn: 'Which of the following is an EVEN number?',
    optionsGu: items.map(String),
    optionsEn: items.map(String),
    correctIndex: items.indexOf(target),
    explanationGu: `${target} નો એકમનો અંક ${target % 10} હોવાથી તે બેકી સંખ્યા છે.`,
    explanationEn: `${target} ends in ${target % 10}, so it is an even number.`,
  };
}

function generateAdditionQuestion(idx: number): FlnTestQuestion {
  const a = randInt(125, 680);
  const b = randInt(115, 490);
  const ans = a + b;
  const { options, correctIndex } = buildNumericOptions(ans, [10, -10, 100]);
  return {
    id: `gen-${idx}-add`,
    topicGu: 'સરવાળો',
    topicEn: 'Addition',
    questionGu: `${a} + ${b} = કેટલા થાય?`,
    questionEn: `What is ${a} + ${b}?`,
    optionsGu: options,
    optionsEn: options,
    correctIndex,
    explanationGu: `${a} + ${b} = ${ans}.`,
    explanationEn: `${a} + ${b} = ${ans}.`,
  };
}

function generateSubtractionQuestion(idx: number): FlnTestQuestion {
  const a = randInt(450, 980);
  const b = randInt(120, a - 50);
  const ans = a - b;
  const { options, correctIndex } = buildNumericOptions(ans, [10, -10, 20]);
  return {
    id: `gen-${idx}-sub`,
    topicGu: 'બાદબાકી',
    topicEn: 'Subtraction',
    questionGu: `${a} − ${b} = કેટલા થાય?`,
    questionEn: `What is ${a} − ${b}?`,
    optionsGu: options,
    optionsEn: options,
    correctIndex,
    explanationGu: `${a} − ${b} = ${ans}.`,
    explanationEn: `${a} − ${b} = ${ans}.`,
  };
}

function generateMultiplicationQuestion(idx: number): FlnTestQuestion {
  const a = randInt(115, 485);
  const b = randInt(4, 9);
  const ans = a * b;
  const { options, correctIndex } = buildNumericOptions(ans, [b, -b, 10]);
  return {
    id: `gen-${idx}-mul`,
    topicGu: 'ગુણાકાર',
    topicEn: 'Multiplication',
    questionGu: `${a} × ${b} = કેટલા થાય?`,
    questionEn: `What is ${a} × ${b}?`,
    optionsGu: options,
    optionsEn: options,
    correctIndex,
    explanationGu: `${a} × ${b} = ${ans}.`,
    explanationEn: `${a} × ${b} = ${ans}.`,
  };
}

function generateDivisionQuestion(idx: number): FlnTestQuestion {
  const divisor = randInt(3, 12);
  const quotient = randInt(25, 160);
  const dividend = divisor * quotient;
  const { options, correctIndex } = buildNumericOptions(quotient, [1, -1, 10]);
  return {
    id: `gen-${idx}-div`,
    topicGu: 'ભાગાકાર',
    topicEn: 'Division',
    questionGu: `${dividend} ÷ ${divisor} = કેટલા થાય?`,
    questionEn: `What is ${dividend} ÷ ${divisor}?`,
    optionsGu: options,
    optionsEn: options,
    correctIndex,
    explanationGu: `${dividend} ÷ ${divisor} = ${quotient}.`,
    explanationEn: `${dividend} ÷ ${divisor} = ${quotient}.`,
  };
}

function generateWordProblemQuestion(idx: number): FlnTestQuestion {
  const variant = randInt(0, 2);
  if (variant === 0) {
    const a = randInt(1200, 4500);
    const b = randInt(1100, 3500);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, [100, -100, 10]);
    return {
      id: `gen-${idx}-wp-add`,
      topicGu: 'કોયડા ઉકેલો',
      topicEn: 'Word Problem',
      questionGu: `એક બાગમાં જાસુદના ${a} છોડ અને સૂર્યમુખીના ${b} છોડ છે, તો બાગમાં કુલ કેટલા છોડ થાય?`,
      questionEn: `A garden has ${a} hibiscus plants and ${b} sunflower plants. How many plants are there in total?`,
      optionsGu: options,
      optionsEn: options,
      correctIndex,
      explanationGu: `કુલ છોડ = ${a} + ${b} = ${ans}.`,
      explanationEn: `Total plants = ${a} + ${b} = ${ans}.`,
    };
  }
  if (variant === 1) {
    const total = randInt(4000, 8500);
    const boys = randInt(1800, total - 500);
    const girls = total - boys;
    const { options, correctIndex } = buildNumericOptions(girls, [100, -100, 20]);
    return {
      id: `gen-${idx}-wp-sub`,
      topicGu: 'કોયડા ઉકેલો',
      topicEn: 'Word Problem',
      questionGu: `એક શાળામાં કુલ ${total} વિદ્યાર્થીઓ છે, તેમાંથી ${boys} છોકરાઓ છે, તો છોકરીઓની સંખ્યા કેટલી હશે?`,
      questionEn: `A school has ${total} students in total. If ${boys} are boys, how many are girls?`,
      optionsGu: options,
      optionsEn: options,
      correctIndex,
      explanationGu: `છોકરીઓ = ${total} − ${boys} = ${girls}.`,
      explanationEn: `Girls = ${total} − ${boys} = ${girls}.`,
    };
  }
  const perBasket = randInt(25, 65);
  const baskets = randInt(6, 15);
  const total = perBasket * baskets;
  const { options, correctIndex } = buildNumericOptions(total, [perBasket, -perBasket, 10]);
  return {
    id: `gen-${idx}-wp-mul`,
    topicGu: 'કોયડા ઉકેલો',
    topicEn: 'Word Problem',
    questionGu: `એક ટોપલામાં ${perBasket} કેરીઓ છે, તો આવા ${baskets} ટોપલામાં કુલ કેટલી કેરીઓ થાય?`,
    questionEn: `One basket holds ${perBasket} mangoes. How many mangoes are there in ${baskets} such baskets?`,
    optionsGu: options,
    optionsEn: options,
    correctIndex,
    explanationGu: `કુલ કેરીઓ = ${perBasket} × ${baskets} = ${total}.`,
    explanationEn: `Total mangoes = ${perBasket} × ${baskets} = ${total}.`,
  };
}

/**
 * Generates a fresh 10-question FLN test covering Literacy & Numeracy
 * topics from the Std 6-8 FLN Workbook PDF.
 */
export function generateFlnTest(testNumber: number): FlnTestQuestion[] {
  const literacySample = shuffle(STATIC_LITERACY_BANK)
    .slice(0, 2)
    .map((q, i) => ({ ...q, id: `t${testNumber}-lit-${i}` }));

  const numeracyQuestions: FlnTestQuestion[] = [
    generateSmallestOrLargestQuestion(1),
    generateBeforeAfterBetweenQuestion(2),
    generatePlaceValueQuestion(3),
    generateOddEvenQuestion(4),
    generateAdditionQuestion(5),
    generateSubtractionQuestion(6),
    generateMultiplicationQuestion(7),
    generateDivisionQuestion(8),
  ];

  // Swap one numeracy slot for a word problem to keep variety high
  numeracyQuestions[randInt(0, numeracyQuestions.length - 1)] = generateWordProblemQuestion(9);

  return shuffle([...literacySample, ...numeracyQuestions]).map((q, idx) => ({
    ...q,
    id: `test-${testNumber}-q-${idx + 1}`,
  }));
}
