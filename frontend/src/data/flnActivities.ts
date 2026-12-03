export interface FlnQuestion {
  id: string;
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

export interface FlnActivity {
  id: string;
  number: number;
  category: 'LITERACY' | 'NUMERACY';
  titleGu: string;
  titleEn: string;
  subtitleGu: string;
  subtitleEn: string;
  pagesRef: string;
  questions: FlnQuestion[];
}

export const FLN_ACTIVITIES: FlnActivity[] = [
  {
    id: 'fln-act-1',
    number: 1,
    category: 'LITERACY',
    titleGu: 'પ્રવૃત્તિ ૧: વાંચો અને સમજો (સરળ અને માત્રાવાળા શબ્દો)',
    titleEn: 'Activity 1: Basic & Matra Words (Gujarati Reading)',
    subtitleGu: 'કાર્યપોથી પાના નં. ૨ થી ૫ પર આધારિત ૧૦ પાયાના શબ્દો અને વાક્યો',
    subtitleEn: '10 foundational word & sentence questions from Workbook Pages 2–5',
    pagesRef: 'Pages 2–5',
    questions: [
      {
        id: 'a1-q1',
        questionGu: 'નીચેનામાંથી કયો શબ્દ "દ" અક્ષરથી શરૂ થાય છે અને કાર્યપોથીમાં આપેલ છે?',
        questionEn: 'Which word from the workbook starts with "દ" (Da)?',
        optionsGu: ['વર', 'દાદર', 'સાગર', 'નાગર'],
        optionsEn: ['વર (Var)', 'દાદર (Dadar)', 'સાગર (Sagar)', 'નાગર (Nagar)'],
        correctIndex: 1,
        explanationGu: '"દાદર" શબ્દ "દ" અક્ષર અને કાના ("ા") ની માત્રાથી શરૂ થાય છે (પાનું ૨).',
        explanationEn: '"દાદર" starts with "દ" and uses the "ા" matra (Page 2).'
      },
      {
        id: 'a1-q2',
        questionGu: 'વાક્ય પૂર્ણ કરો: "મગન ______ જા." (પાનું ૨)',
        questionEn: 'Complete the sentence from Page 2: "મગન ______ જા."',
        optionsGu: ['જામનગર', 'વડોદરા', 'સુરત', 'રાજકોટ'],
        optionsEn: ['જામનગર (Jamnagar)', 'વડોદરા (Vadodara)', 'સુરત (Surat)', 'રાજકોટ (Rajkot)'],
        correctIndex: 0,
        explanationGu: 'કાર્યપોથીના પાના ૨ પર વાક્ય આપેલ છે: "મગન જામનગર જા."',
        explanationEn: 'Page 2 of the FLN workbook reads: "મગન જામનગર જા."'
      },
      {
        id: 'a1-q3',
        questionGu: 'નીચેનામાંથી "કા" અને "રા" માત્રાવાળો કયો શબ્દ છે? (પાનું ૩)',
        questionEn: 'Which word has the "ા" (Aa) matra as practiced on Page 3?',
        optionsGu: ['અમર', 'કસમ', 'કાકરા', 'છમક'],
        optionsEn: ['અમર (Amar)', 'કસમ (Kasam)', 'કાકરા (Kakra)', 'છમક (Chhamak)'],
        correctIndex: 2,
        explanationGu: '"કાકરા" શબ્દમાં ક+ા, ક, ર+ા એટલે કે કાનાની માત્રા છે.',
        explanationEn: '"કાકરા" contains the "ા" matra on ક and ર.'
      },
      {
        id: 'a1-q4',
        questionGu: 'વાક્ય પૂર્ણ કરો: "મને ______ ગમે છે." (પાનું ૩)',
        questionEn: 'Complete the sentence from Page 3: "મને ______ ગમે છે."',
        optionsGu: ['મેદાન', 'કેરમ', 'બજાર', 'અનાજ'],
        optionsEn: ['મેદાન (Medan)', 'કેરમ (Carrom)', 'બજાર (Bazar)', 'અનાજ (Anaj)'],
        correctIndex: 1,
        explanationGu: 'પાના ૩ પર વાક્ય આપેલ છે: "મને કેરમ ગમે છે."',
        explanationEn: 'Page 3 states: "મને કેરમ ગમે છે."'
      },
      {
        id: 'a1-q5',
        questionGu: '"સ-ર-ક-સ" અક્ષરો જોડીને કયો શબ્દ બને છે? (પાનું ૪)',
        questionEn: 'Which word is formed by joining "સ-ર-ક-સ" (Page 4)?',
        optionsGu: ['સરસ', 'સરકસ', 'નિકાસ', 'ઈમાનદાર'],
        optionsEn: ['સરસ', 'સરકસ (Sarkas)', 'નિકાસ', 'ઈમાનદાર'],
        correctIndex: 1,
        explanationGu: '"કાકા સરકસમાં કામ કરે છે." — સ+ર+ક+સ = સરકસ (પાનું ૪).',
        explanationEn: 'Joining સ+ર+ક+સ forms "સરકસ" (Circus, Page 4).'
      },
      {
        id: 'a1-q6',
        questionGu: 'નીચેનામાંથી દીર્ઘ "ઈ" (ી) ની માત્રાવાળો કયો શબ્દ છે? (પાનું ૪)',
        questionEn: 'Which word uses the long "ઈ / ી" matra (Page 4)?',
        optionsGu: ['પગ', 'ડમર', 'પાણી', 'તાતણ'],
        optionsEn: ['પગ', 'ડમર', 'પાણી (Pani)', 'તાતણ'],
        correctIndex: 2,
        explanationGu: '"પાણી" શબ્દમાં ણ ને દીર્ઘ ઈ (ી) ની માત્રા લાગેલી છે.',
        explanationEn: '"પાણી" (water) uses the "ી" matra.'
      },
      {
        id: 'a1-q7',
        questionGu: 'વાક્ય પૂર્ણ કરો: "ગામમાં ______ આવે છે." (પાનું ૩)',
        questionEn: 'Complete the sentence from Page 3: "ગામમાં ______ આવે છે."',
        optionsGu: ['બસ', 'આગગાડી', 'ટપાલ', 'ચકલી'],
        optionsEn: ['બસ (Bus)', 'આગગાડી (Train)', 'ટપાલ (Post)', 'ચકલી (Sparrow)'],
        correctIndex: 0,
        explanationGu: 'પાના ૩ પર આપેલ વાક્ય: "ગામમાં બસ આવે છે."',
        explanationEn: 'Page 3 reads: "ગામમાં બસ આવે છે."'
      },
      {
        id: 'a1-q8',
        questionGu: 'નીચેનામાંથી બે માત્રા ("ૈ") વાળો કયો શબ્દ છે? (પાનું ૫)',
        questionEn: 'Which word has the "ૈ" (Ai) matra from Page 5?',
        optionsGu: ['ટપાલ', 'ખેતર', 'સૈનિક', 'ટેબલ'],
        optionsEn: ['ટપાલ', 'ખેતર', 'સૈનિક (Sainik)', 'ટેબલ'],
        correctIndex: 2,
        explanationGu: '"સૈનિક" માં સ ને બે માત્રા (ૈ) લાગેલ છે (પાનું ૫).',
        explanationEn: '"સૈનિક" (soldier) uses the "ૈ" matra on સ (Page 5).'
      },
      {
        id: 'a1-q9',
        questionGu: 'વાક્ય પૂર્ણ કરો: "______ દવા આપે છે." (પાનું ૫)',
        questionEn: 'Complete the sentence from Page 5: "______ દવા આપે છે."',
        optionsGu: ['સૈનિક', 'વૈદ', 'દાદા', 'કાકા'],
        optionsEn: ['સૈનિક', 'વૈદ (Vaidya)', 'દાદા', 'કાકા'],
        correctIndex: 1,
        explanationGu: 'પાના ૫ પર આપેલ વાક્ય છે: "વૈદ દવા આપે છે."',
        explanationEn: 'Page 5 reads: "વૈદ દવા આપે છે."'
      },
      {
        id: 'a1-q10',
        questionGu: 'નીચેનામાંથી સાચો જોડણીવાળો શબ્દ કયો છે? (પાનું ૪)',
        questionEn: 'Identify the correctly spelled word from Page 4:',
        optionsGu: ['આગગાડી', 'આગગડી', 'અગગાડી', 'આગગાડિ'],
        optionsEn: ['આગગાડી', 'આગગડી', 'અગગાડી', 'આગગાડિ'],
        correctIndex: 0,
        explanationGu: 'સાચો શબ્દ "આગગાડી" છે (પાનું ૪).',
        explanationEn: '"આગગાડી" (train) is the correct spelling (Page 4).'
      }
    ]
  },
  {
    id: 'fln-act-2',
    number: 2,
    category: 'LITERACY',
    titleGu: 'પ્રવૃત્તિ ૨: જોડાક્ષરો, અનુસ્વાર અને જ્ઞાનેન્દ્રિયો',
    titleEn: 'Activity 2: Conjunct Letters, Anusvara & Sense Organs',
    subtitleGu: 'કાર્યપોથી પાના નં. ૬ થી ૧૨ પર આધારિત શબ્દ અને વાક્ય સમજ',
    subtitleEn: '10 questions on conjunct words, anusvara, and sense organs (Pages 6–12)',
    pagesRef: 'Pages 6–12',
    questions: [
      {
        id: 'a2-q1',
        questionGu: 'વાક્ય પૂર્ણ કરો: "નિરવને ______ ગમે છે." (પાનું ૬)',
        questionEn: 'Complete the sentence from Page 6: "નિરવને ______ ગમે છે."',
        optionsGu: ['હરણ', 'ઘુવડ', 'તળાવ', 'ખજૂર'],
        optionsEn: ['હરણ (Deer)', 'ઘુવડ (Owl)', 'તળાવ (Pond)', 'ખજૂર (Dates)'],
        correctIndex: 1,
        explanationGu: 'પાના ૬ પર આપેલ વાક્ય: "નિરવને ઘુવડ ગમે છે."',
        explanationEn: 'Page 6 states: "નિરવને ઘુવડ ગમે છે."'
      },
      {
        id: 'a2-q2',
        questionGu: 'વાક્ય પૂર્ણ કરો: "ખેડુત ______ ચલાવે છે." (પાનું ૭)',
        questionEn: 'Complete the sentence from Page 7: "ખેડુત ______ ચલાવે છે."',
        optionsGu: ['નૌકા', 'હળ', 'ટોપલો', 'ફિરકી'],
        optionsEn: ['નૌકા (Boat)', 'હળ (Plough)', 'ટોપલો (Basket)', 'ફિરકી'],
        correctIndex: 1,
        explanationGu: 'પાના ૭ પર આપેલ વાક્ય: "ખેડુત હળ ચલાવે છે."',
        explanationEn: 'Page 7 states: "ખેડુત હળ ચલાવે છે."'
      },
      {
        id: 'a2-q3',
        questionGu: 'નીચેનામાંથી "ૌ" માત્રાવાળો શબ્દ કયો છે? (પાનું ૭)',
        questionEn: 'Which word uses the "ૌ" (Au) matra from Page 7?',
        optionsGu: ['નૌકા', 'ચોદશ', 'જોકર', 'નોકર'],
        optionsEn: ['નૌકા (Nauka)', 'ચોદશ', 'જોકર', 'નોકર'],
        correctIndex: 0,
        explanationGu: '"નૌકા" શબ્દમાં ન ને "ૌ" (કાનો અને બે માત્રા) છે (પાનું ૭).',
        explanationEn: '"નૌકા" (boat) has the "ૌ" matra (Page 7).'
      },
      {
        id: 'a2-q4',
        questionGu: 'વાક્ય પૂર્ણ કરો: "જંગલમાં માટીના ______ છે." (પાનું ૮)',
        questionEn: 'Complete the sentence from Page 8: "જંગલમાં માટીના ______ છે."',
        optionsGu: ['શંખ', 'ઢગલા', 'ઘંટ', 'પતંગિયું'],
        optionsEn: ['શંખ', 'ઢગલા (Heaps)', 'ઘંટ', 'પતંગિયું'],
        correctIndex: 1,
        explanationGu: 'પાના ૮ પર વાક્ય આપેલ છે: "જંગલમાં માટીના ઢગલા છે."',
        explanationEn: 'Page 8 reads: "જંગલમાં માટીના ઢગલા છે."'
      },
      {
        id: 'a2-q5',
        questionGu: 'ષટ્કોણને કેટલા ખૂણા હોય છે? (પાનું ૯)',
        questionEn: 'How many corners/angles does a hexagon (ષટ્કોણ) have? (Page 9)',
        optionsGu: ['૪', '૫', '૬', '૮'],
        optionsEn: ['4', '5', '6', '8'],
        correctIndex: 2,
        explanationGu: 'પાના ૯ પર વાક્ય છે: "ષટ્કોણને છ ખૂણા હોય છે."',
        explanationEn: 'Page 9 states: "ષટ્કોણને છ ખૂણા હોય છે." (A hexagon has 6 angles).'
      },
      {
        id: 'a2-q6',
        questionGu: 'કયા મહિનામાં વરસાદ પડે છે? (પાનું ૧૦)',
        questionEn: 'In which month does it rain according to Page 10?',
        optionsGu: ['ચૈતર', 'શ્રાવણ', 'પોષ', 'વૈશાખ'],
        optionsEn: ['ચૈતર', 'શ્રાવણ (Shravan)', 'પોષ', 'વૈશાખ'],
        correctIndex: 1,
        explanationGu: 'પાના ૧૦ પર વાક્ય છે: "શ્રાવણ મહિનામાં વરસાદ પડે છે."',
        explanationEn: 'Page 10 states: "શ્રાવણ મહિનામાં વરસાદ પડે છે."'
      },
      {
        id: 'a2-q7',
        questionGu: 'વાક્ય પૂર્ણ કરો: "______ હાથ-પગ લુછવા કામ આવે છે." (પાનું ૧૦)',
        questionEn: 'Complete the sentence from Page 10: "______ હાથ-પગ લુછવા કામ આવે છે."',
        optionsGu: ['રુમાલ', 'ઉપરનું', 'માપપટ્ટી', 'પથ્થર'],
        optionsEn: ['રુમાલ (Handkerchief)', 'ઉપરનું', 'માપપટ્ટી', 'પથ્થર'],
        correctIndex: 0,
        explanationGu: 'પાના ૧૦ પર વાક્ય છે: "રુમાલ હાથ-પગ લુછવા કામ આવે છે."',
        explanationEn: 'Page 10 states: "રુમાલ હાથ-પગ લુછવા કામ આવે છે."'
      },
      {
        id: 'a2-q8',
        questionGu: 'નીચેનામાંથી કયો જોડાક્ષર શબ્દ છે? (પાનું ૧૧)',
        questionEn: 'Which of the following is a conjunct-letter (જોડાક્ષર) word from Page 11?',
        optionsGu: ['વૃક્ષ', 'સરસ', 'દન', 'રસ'],
        optionsEn: ['વૃક્ષ (Vruksh)', 'સરસ', 'દન', 'રસ'],
        correctIndex: 0,
        explanationGu: '"વૃક્ષ" માં ક્ષ જોડાક્ષર છે અને તે પાના ૧૧ પર આપેલ છે.',
        explanationEn: '"વૃક્ષ" (tree) uses conjunct letter ક્ષ (Page 11).'
      },
      {
        id: 'a2-q9',
        questionGu: 'આપણી પાંચ જ્ઞાનેન્દ્રિયો કઈ કઈ છે? (પાનું ૧૨)',
        questionEn: 'Which are the five sense organs (પાંચ જ્ઞાનેન્દ્રિય) listed on Page 12?',
        optionsGu: [
          'આંખ, કાન, નાક, જીભ અને ત્વચા',
          'હાથ, પગ, માથું, પેટ અને વાળ',
          'દાંત, નખ, આંગળી, ખભો અને ગળું',
          'હૃદય, ફેફસાં, હાથ, કાન અને આંખ'
        ],
        optionsEn: [
          'Eyes, Ears, Nose, Tongue, and Skin',
          'Hands, Legs, Head, Stomach, and Hair',
          'Teeth, Nails, Fingers, Shoulder, and Throat',
          'Heart, Lungs, Hands, Ears, and Eyes'
        ],
        correctIndex: 0,
        explanationGu: 'પાના ૧૨ મુજબ આંખ, કાન, નાક, જીભ અને ત્વચા એ પાંચ જ્ઞાનેન્દ્રિય છે.',
        explanationEn: 'Page 12 lists: Eyes (આંખ), Ears (કાન), Nose (નાક), Tongue (જીભ), and Skin (ત્વચા).'
      },
      {
        id: 'a2-q10',
        questionGu: '"વિજ્ઞાપન" એટલે શું? (પાનું ૧૨)',
        questionEn: 'What does "વિજ્ઞાપન" mean according to Page 12?',
        optionsGu: ['રમત કે મનોરંજન', 'નિવેદન, વિનંતી કે જાહેર ખબર', 'વાર્તા કે ગીત', 'ખેતીનું ઓજાર'],
        optionsEn: ['Game or entertainment', 'Announcement, request, or advertisement', 'Story or song', 'Farming tool'],
        correctIndex: 1,
        explanationGu: 'પાના ૧૨ મુજબ: "વિજ્ઞાપન પણ એટલે નિવેદન કે વિનંતી. વિજ્ઞાપનને જાહેર ખબર પણ કહેવાય."',
        explanationEn: 'Page 12 explains: વિજ્ઞાપન means an announcement, request, or public advertisement.'
      }
    ]
  },
  {
    id: 'fln-act-3',
    number: 3,
    category: 'LITERACY',
    titleGu: 'પ્રવૃત્તિ ૩: વાંચો, સમજો અને લખો (વાર્તા અને ગીત)',
    titleEn: 'Activity 3: Reading Comprehension (Stories & Poems)',
    subtitleGu: 'કાર્યપોથી પાના નં. ૧૩ થી ૧૬ ની વાર્તાઓ અને ગીતો પરથી ૧૦ પ્રશ્નો',
    subtitleEn: '10 comprehension questions from the stories and poems on Pages 13–16',
    pagesRef: 'Pages 13–16',
    questions: [
      {
        id: 'a3-q1',
        passageGu: 'એક કાગડો હતો. કાગડાને એક પૂરી મળી. શિયાળે કાગડાના મોંમાં પૂરી જોઈ અને તેને મૂર્ખ બનાવી ગીત ગાવા કહ્યું. કાગડાએ જેવું મોં ખોલ્યું કે પૂરી નીચે પડી ગઈ અને શિયાળ પૂરી લઈ જતું રહ્યું.',
        passageEn: 'A crow found a puri. A fox saw it and tricked the crow into singing. When the crow opened its mouth, the puri fell and the fox took it away.',
        questionGu: 'વાર્તામાં કોણ કોણ હતું? (પાનું ૧૩)',
        questionEn: 'Who were the characters in the story? (Page 13)',
        optionsGu: ['હંસ અને ઉંદર', 'કાગડો અને શિયાળ', 'સિંહ અને ઉંદર', 'મોર અને બતક'],
        optionsEn: ['Swan and Mouse', 'Crow and Fox', 'Lion and Mouse', 'Peacock and Duck'],
        correctIndex: 1,
        explanationGu: 'પાના ૧૩ ની વાર્તામાં કાગડો અને શિયાળ હતા.',
        explanationEn: 'The story on Page 13 features the Crow and the Fox.'
      },
      {
        id: 'a3-q2',
        questionGu: 'કાગડાને શું મળ્યું હતું? (પાનું ૧૩)',
        questionEn: 'What did the crow find? (Page 13)',
        optionsGu: ['લાડુ', 'પૂરી', 'કેરી', 'માખણ'],
        optionsEn: ['Laddu', 'Puri', 'Mango', 'Butter'],
        correctIndex: 1,
        explanationGu: 'વાર્તા મુજબ: "કાગડાને એક પૂરી મળી."',
        explanationEn: 'According to Page 13, the crow found a puri.'
      },
      {
        id: 'a3-q3',
        questionGu: 'કાગડાએ ગાવાનું શરૂ કર્યું તો શું થયું? (પાનું ૧૩)',
        questionEn: 'What happened when the crow started singing? (Page 13)',
        optionsGu: [
          'શિયાળ નાચી ઊઠ્યું',
          'પૂરી નીચે પડી ગઈ અને શિયાળ લઈ ગયું',
          'કાગડો ઊડી ગયો',
          'વરસાદ શરૂ થયો'
        ],
        optionsEn: [
          'The fox started dancing',
          'The puri fell down and the fox took it away',
          'The crow flew away',
          'It started raining'
        ],
        correctIndex: 1,
        explanationGu: 'કાગડાએ ગીત ગાવા મોં ખોલ્યું એટલે પૂરી નીચે પડી ગઈ અને શિયાળ લઈ જતું રહ્યું.',
        explanationEn: 'As soon as the crow opened its mouth to sing, the puri fell and the fox took it.'
      },
      {
        id: 'a3-q4',
        questionGu: '"કાગડાએ શિયાળને મૂર્ખ બનાવ્યું." — આ વિધાન સાચું છે કે ખોટું? (પાનું ૧૩)',
        questionEn: '"The crow fooled the fox." — Is this True or False? (Page 13)',
        optionsGu: ['સાચું', 'ખોટું'],
        optionsEn: ['True', 'False'],
        correctIndex: 1,
        explanationGu: 'આ વિધાન ખોટું છે, કારણ કે શિયાળે કાગડાને મૂર્ખ બનાવ્યો હતો.',
        explanationEn: 'False — the fox fooled the crow.'
      },
      {
        id: 'a3-q5',
        passageGu: 'દાદાનો ડંગોરો લીધો, તેનો તો મેં ઘોડો કીધો, ઘોડો ચાલે રૂમઝૂમ, ધરતી ધ્રુજે ધમધમ...',
        passageEn: 'Poem (Page 14): "I took Grandpa\'s stick and made it my horse; the horse walks rumjhum, the earth shakes dhamdham..."',
        questionGu: 'ગીતમાં ડંગોરો કોનો છે? (પાનું ૧૪)',
        questionEn: 'Whose stick (ડંગોરો) is it in the poem? (Page 14)',
        optionsGu: ['કાકાનો', 'દાદાનો', 'મામાનો', 'ભાઈનો'],
        optionsEn: ["Uncle's", "Grandpa's (દાદાનો)", "Maternal uncle's", "Brother's"],
        correctIndex: 1,
        explanationGu: 'ગીતની પહેલી પંક્તિ છે: "દાદાનો ડંગોરો લીધો."',
        explanationEn: 'The first line says: "દાદાનો ડંગોરો લીધો" (Grandpa\'s stick).'
      },
      {
        id: 'a3-q6',
        questionGu: 'ડંગોરામાંથી શું બનાવ્યું છે અને ઘોડો ચાલે ત્યારે ધરતી કેવી રીતે ધ્રુજે છે? (પાનું ૧૪)',
        questionEn: 'What was made from the stick and how does the earth shake? (Page 14)',
        optionsGu: ['હાથી — ટપટપ', 'ઘોડો — ધમધમ', 'ઊંટ — સરરર', 'બળદ — ફરરર'],
        optionsEn: ['Elephant — Taptap', 'Horse — Dhamdham', 'Camel — Sararar', 'Ox — Fararar'],
        correctIndex: 1,
        explanationGu: 'ડંગોરામાંથી ઘોડો બનાવ્યો છે અને ધરતી ધમધમ ધ્રુજે છે.',
        explanationEn: 'A horse was made from the stick and the earth shakes "ધમધમ" (dhamdham).'
      },
      {
        id: 'a3-q7',
        passageGu: 'શિયાળાની ઋતુમાં એક હંસ સરોવર તરફ જતો હતો. તેણે ઠંડીમાં ધ્રુજતા ઉંદરને પોતાની પાંખ નીચે હૂંફ આપી, પણ ઉંદરે હંસની પાંખ કાતરી નાખી. પછી ફરી ઠંડી પડી ત્યારે હંસે ઉંદરને મદદ ન કરી.',
        passageEn: 'Story (Page 15): A swan flying toward a lake sheltered a shivering mouse under its wing, but the mouse chewed the swan\'s wing. Later when it got cold again, the swan did not help the mouse.',
        questionGu: 'હંસ ઊડતો ઊડતો કઈ તરફ જતો હતો? (પાનું ૧૫)',
        questionEn: 'Where was the swan flying to? (Page 15)',
        optionsGu: ['જંગલ તરફ', 'સરોવર તરફ', 'પર્વત તરફ', 'ગામ તરફ'],
        optionsEn: ['Toward the forest', 'Toward the lake (સરોવર તરફ)', 'Toward the mountain', 'Toward the village'],
        correctIndex: 1,
        explanationGu: 'વાર્તા મુજબ: "એક હંસ ઊડતો ઊડતો સરોવર તરફ જતો હતો."',
        explanationEn: 'Page 15 says the swan was flying toward the lake.'
      },
      {
        id: 'a3-q8',
        questionGu: 'હંસે ઉંદરને ફરી કેમ મદદ ન કરી? (પાનું ૧૫)',
        questionEn: 'Why did the swan not help the mouse the second time? (Page 15)',
        optionsGu: [
          'ઉંદર બહુ મોટો થઈ ગયો હતો',
          'ઉંદરે અગાઉ હંસની પાંખ કાતરી નાખી હતી',
          'હંસને ઊંઘ આવતી હતી',
          'સરોવરમાં પાણી ન હતું'
        ],
        optionsEn: [
          'The mouse had grown too big',
          'The mouse had chewed the swan\'s wing earlier',
          'The swan was sleepy',
          'There was no water in the lake'
        ],
        correctIndex: 1,
        explanationGu: 'હંસે ઉંદરને હૂંફ આપી હતી છતાં ઉંદરે તેની પાંખ કાતરી નાખી હતી ("કરો તેવું ભોગવો").',
        explanationEn: 'Even though the swan helped him, the mouse chewed its wing ("As you sow, so shall you reap").'
      },
      {
        id: 'a3-q9',
        passageGu: 'નાનકડું એક પતંગિયું ભાઈ વેરી ગુડ, ફરરર ફરરર ઊડતું રે કાંઈ વેરી વેરી ગુડ, બારીમાંથી સરરર આવ્યું વેરી ગુડ...',
        passageEn: 'Poem (Page 16): "A tiny butterfly brother very good, flying fararar fararar very very good, came sararar through the window very good..."',
        questionGu: 'બારીમાંથી કોણ સરરર આવ્યું? (પાનું ૧૬)',
        questionEn: 'Who came "સરરર" through the window? (Page 16)',
        optionsGu: ['ચકલી', 'પતંગિયું', 'કાગડો', 'પોપટ'],
        optionsEn: ['Sparrow', 'Butterfly (પતંગિયું)', 'Crow', 'Parrot'],
        correctIndex: 1,
        explanationGu: 'ગીતમાં બારીમાંથી નાનકડું પતંગિયું સરરર આવ્યું.',
        explanationEn: 'In the poem on Page 16, the tiny butterfly came through the window.'
      },
      {
        id: 'a3-q10',
        questionGu: 'પતંગિયું તમારા ખભામાં કેવી રીતે બેઠું? (પાનું ૧૬)',
        questionEn: 'How did the butterfly sit on your shoulder? (Page 16)',
        optionsGu: ['ટપુક દઈને', 'ધમધમ દઈને', 'ખડખડ દઈને', 'ઝટપટ દઈને'],
        optionsEn: ['ટપુક દઈને (Tapuk daine)', 'ધમધમ દઈને', 'ખડખડ દઈને', 'ઝટપટ દઈને'],
        correctIndex: 0,
        explanationGu: 'ગીતની પંક્તિ મુજબ: "મારા ખભે ટપુક દઈને વેરી ગુડ."',
        explanationEn: 'Page 16 states: "મારા ખભે ટપુક દઈને વેરી ગુડ."'
      }
    ]
  },
  {
    id: 'fln-act-4',
    number: 4,
    category: 'NUMERACY',
    titleGu: 'પ્રવૃત્તિ ૪: સંખ્યા જ્ઞાન (અંકો અને શબ્દો)',
    titleEn: 'Activity 4: Number Knowledge (Digits & Words)',
    subtitleGu: 'કાર્યપોથી પાના નં. ૧૭ થી ૨૦ પર આધારિત સંખ્યાઓને અંકો અને શબ્દોમાં ઓળખો',
    subtitleEn: '10 questions converting numbers between digits and words (Pages 17–20)',
    pagesRef: 'Pages 17–20',
    questions: [
      {
        id: 'a4-q1',
        questionGu: '"એક સો બાસઠ" ને અંકોમાં કેવી રીતે લખાય? (પાનું ૧૮)',
        questionEn: 'How do you write "એક સો બાસઠ" (One hundred sixty-two) in digits? (Page 18)',
        optionsGu: ['126', '162', '612', '1062'],
        optionsEn: ['126', '162', '612', '1062'],
        correctIndex: 1,
        explanationGu: 'એક સો + બાસઠ (62) = 162.',
        explanationEn: 'One hundred + sixty-two = 162.'
      },
      {
        id: 'a4-q2',
        questionGu: '"પાંચ હજાર બસો બાર" ને અંકોમાં લખો. (પાનું ૧૮)',
        questionEn: 'Write "પાંચ હજાર બસો બાર" (Five thousand two hundred twelve) in digits (Page 18):',
        optionsGu: ['5221', '5122', '5212', '50212'],
        optionsEn: ['5221', '5122', '5212', '50212'],
        correctIndex: 2,
        explanationGu: 'પાંચ હજાર (5000) + બસો (200) + બાર (12) = 5212.',
        explanationEn: '5000 + 200 + 12 = 5212.'
      },
      {
        id: 'a4-q3',
        questionGu: '"તેત્રીસ હજાર બસો બે" ને અંકોમાં લખો. (પાનું ૧૮)',
        questionEn: 'Write "તેત્રીસ હજાર બસો બે" (Thirty-three thousand two hundred two) in digits (Page 18):',
        optionsGu: ['33220', '33202', '33022', '32302'],
        optionsEn: ['33220', '33202', '33022', '32302'],
        correctIndex: 1,
        explanationGu: 'તેત્રીસ હજાર (33000) + બસો (200) + બે (2) = 33202.',
        explanationEn: '33000 + 200 + 2 = 33202.'
      },
      {
        id: 'a4-q4',
        questionGu: '"વીસ હજાર" ને અંકોમાં કેવી રીતે લખાય? (પાનું ૧૮)',
        questionEn: 'How is "વીસ હજાર" (Twenty thousand) written in digits? (Page 18)',
        optionsGu: ['2000', '20000', '200', '200000'],
        optionsEn: ['2000', '20000', '200', '200000'],
        correctIndex: 1,
        explanationGu: 'વીસ હજાર = 20,000 (2 ની પાછળ 4 શૂન્ય).',
        explanationEn: 'Twenty thousand = 20000.'
      },
      {
        id: 'a4-q5',
        questionGu: '175 ને શબ્દોમાં કેવી રીતે લખાય? (પાનું ૧૭)',
        questionEn: 'How is 175 written in words? (Page 17)',
        optionsGu: ['એક સો પંચાવન', 'એક સો પંચોતેર', 'એક સો પંચ્યાસી', 'સાત સો પંદર'],
        optionsEn: ['One hundred fifty-five', 'One hundred seventy-five (એક સો પંચોતેર)', 'One hundred eighty-five', 'Seven hundred fifteen'],
        correctIndex: 1,
        explanationGu: '175 = એક સો પંચોતેર.',
        explanationEn: '175 in Gujarati words is "એક સો પંચોતેર".'
      },
      {
        id: 'a4-q6',
        questionGu: '9999 ને શબ્દોમાં શું કહેવાય? (પાનું ૧૭)',
        questionEn: 'How is 9999 written in words? (Page 17)',
        optionsGu: [
          'નવ સો નવ્વાણું',
          'નવ હજાર નવ સો નવ્વાણું',
          'નવ હજાર નવ્વાણું',
          'નવ હજાર નવ સો'
        ],
        optionsEn: [
          'Nine hundred ninety-nine',
          'Nine thousand nine hundred ninety-nine (નવ હજાર નવ સો નવ્વાણું)',
          'Nine thousand ninety-nine',
          'Nine thousand nine hundred'
        ],
        correctIndex: 1,
        explanationGu: '9999 = નવ હજાર નવ સો નવ્વાણું.',
        explanationEn: '9999 is "નવ હજાર નવ સો નવ્વાણું".'
      },
      {
        id: 'a4-q7',
        questionGu: '2022 ને શબ્દોમાં શું કહેવાય? (પાનું ૨૦)',
        questionEn: 'How is 2022 written in words? (Page 20)',
        optionsGu: ['બે હજાર વીસ', 'બે હજાર બાવીસ', 'બે સો બાવીસ', 'વીસ હજાર બાવીસ'],
        optionsEn: ['Two thousand twenty', 'Two thousand twenty-two (બે હજાર બાવીસ)', 'Two hundred twenty-two', 'Twenty thousand twenty-two'],
        correctIndex: 1,
        explanationGu: '2022 = બે હજાર બાવીસ.',
        explanationEn: '2022 is "બે હજાર બાવીસ".'
      },
      {
        id: 'a4-q8',
        questionGu: '8005 ને શબ્દોમાં લખો. (પાનું ૧૯)',
        questionEn: 'Write 8005 in words (Page 19):',
        optionsGu: ['આઠ હજાર પચાસ', 'આઠ સો પાંચ', 'આઠ હજાર પાંચ', 'એંસી હજાર પાંચ'],
        optionsEn: ['Eight thousand fifty', 'Eight hundred five', 'Eight thousand five (આઠ હજાર પાંચ)', 'Eighty thousand five'],
        correctIndex: 2,
        explanationGu: '8005 = આઠ હજાર પાંચ (શતક અને દશકના સ્થાને 0 છે).',
        explanationEn: '8005 is "આઠ હજાર પાંચ".'
      },
      {
        id: 'a4-q9',
        questionGu: '"પાંચ હજાર છ સો નવ" ને અંકોમાં લખો. (પાનું ૧૮)',
        questionEn: 'Write "પાંચ હજાર છ સો નવ" (Five thousand six hundred nine) in digits (Page 18):',
        optionsGu: ['5690', '5609', '5069', '6509'],
        optionsEn: ['5690', '5609', '5069', '6509'],
        correctIndex: 1,
        explanationGu: 'પાંચ હજાર (5000) + છ સો (600) + નવ (9) = 5609.',
        explanationEn: '5000 + 600 + 9 = 5609.'
      },
      {
        id: 'a4-q10',
        questionGu: '10099 ને શબ્દોમાં કેવી રીતે વાંચીશું? (પાનું ૧૯)',
        questionEn: 'How do you read 10099 in words? (Page 19)',
        optionsGu: [
          'એક હજાર નવ્વાણું',
          'દસ હજાર નવ્વાણું',
          'એક સો નવ્વાણું',
          'દસ હજાર નવ સો નવ્વાણું'
        ],
        optionsEn: [
          'One thousand ninety-nine',
          'Ten thousand ninety-nine (દસ હજાર નવ્વાણું)',
          'One hundred ninety-nine',
          'Ten thousand nine hundred ninety-nine'
        ],
        correctIndex: 1,
        explanationGu: '10099 = દસ હજાર (10,000) + નવ્વાણું (99) = દસ હજાર નવ્વાણું.',
        explanationEn: '10099 is "દસ હજાર નવ્વાણું".'
      }
    ]
  },
  {
    id: 'fln-act-5',
    number: 5,
    category: 'NUMERACY',
    titleGu: 'પ્રવૃત્તિ ૫: સંખ્યા તુલના, ક્રમ, સ્થાનકિંમત અને એકી-બેકી',
    titleEn: 'Activity 5: Number Order, Place Value & Odd/Even',
    subtitleGu: 'કાર્યપોથી પાના નં. ૨૧ થી ૨૫ પર આધારિત ૧૦ પ્રશ્નો',
    subtitleEn: '10 questions on smallest/largest, ordering, place value & odd/even (Pages 21–25)',
    pagesRef: 'Pages 21–25',
    questions: [
      {
        id: 'a5-q1',
        questionGu: '805, 408, 311 માં સૌથી નાની સંખ્યા કઈ છે? (પાનું ૨૧)',
        questionEn: 'Which is the smallest number among 805, 408, 311? (Page 21)',
        optionsGu: ['805', '408', '311', 'બધી સરખી છે'],
        optionsEn: ['805', '408', '311', 'All equal'],
        correctIndex: 2,
        explanationGu: '311 < 408 < 805 હોવાથી સૌથી નાની સંખ્યા 311 છે.',
        explanationEn: '311 is smaller than both 408 and 805.'
      },
      {
        id: 'a5-q2',
        questionGu: '7490, 9015, 8700 માં સૌથી મોટી સંખ્યા કઈ છે? (પાનું ૨૧)',
        questionEn: 'Which is the largest number among 7490, 9015, 8700? (Page 21)',
        optionsGu: ['7490', '9015', '8700', '7400'],
        optionsEn: ['7490', '9015', '8700', '7400'],
        correctIndex: 1,
        explanationGu: '9015 > 8700 > 7490 હોવાથી સૌથી મોટી સંખ્યા 9015 છે.',
        explanationEn: '9015 is the greatest number.'
      },
      {
        id: 'a5-q3',
        questionGu: '545 ની તરત પહેલાની સંખ્યા કઈ આવે? (પાનું ૨૨)',
        questionEn: 'What number comes immediately before 545? (Page 22)',
        optionsGu: ['546', '544', '540', '535'],
        optionsEn: ['546', '544', '540', '535'],
        correctIndex: 1,
        explanationGu: '545 - 1 = 544.',
        explanationEn: 'The predecessor of 545 is 544.'
      },
      {
        id: 'a5-q4',
        questionGu: '599 ની તરત પછીની સંખ્યા કઈ આવે? (પાનું ૨૨)',
        questionEn: 'What number comes immediately after 599? (Page 22)',
        optionsGu: ['598', '600', '601', '500'],
        optionsEn: ['598', '600', '601', '500'],
        correctIndex: 1,
        explanationGu: '599 + 1 = 600.',
        explanationEn: 'The successor of 599 is 600.'
      },
      {
        id: 'a5-q5',
        questionGu: '2397 અને 2399 ની વચ્ચેની સંખ્યા કઈ છે? (પાનું ૨૨)',
        questionEn: 'Which number lies between 2397 and 2399? (Page 22)',
        optionsGu: ['2396', '2398', '2400', '2389'],
        optionsEn: ['2396', '2398', '2400', '2389'],
        correctIndex: 1,
        explanationGu: '2397, 2398, 2399 — વચ્ચેની સંખ્યા 2398 છે.',
        explanationEn: '2398 comes between 2397 and 2399.'
      },
      {
        id: 'a5-q6',
        questionGu: '215, 115, 615 ને ચડતા ક્રમમાં ગોઠવો. (પાનું ૨૩)',
        questionEn: 'Arrange 215, 115, 615 in ascending order (Page 23):',
        optionsGu: ['615, 215, 115', '115, 215, 615', '215, 115, 615', '115, 615, 215'],
        optionsEn: ['615, 215, 115', '115, 215, 615', '215, 115, 615', '115, 615, 215'],
        correctIndex: 1,
        explanationGu: 'ચડતો ક્રમ એટલે નાનીથી મોટી સંખ્યા તરફ: 115, 215, 615.',
        explanationEn: 'Ascending order goes from smallest to largest: 115, 215, 615.'
      },
      {
        id: 'a5-q7',
        questionGu: '850, 150, 905 ને ઊતરતા ક્રમમાં ગોઠવો. (પાનું ૨૩)',
        questionEn: 'Arrange 850, 150, 905 in descending order (Page 23):',
        optionsGu: ['150, 850, 905', '850, 905, 150', '905, 850, 150', '905, 150, 850'],
        optionsEn: ['150, 850, 905', '850, 905, 150', '905, 850, 150', '905, 150, 850'],
        correctIndex: 2,
        explanationGu: 'ઊતરતો ક્રમ એટલે મોટીથી નાની સંખ્યા તરફ: 905, 850, 150.',
        explanationEn: 'Descending order goes from largest to smallest: 905, 850, 150.'
      },
      {
        id: 'a5-q8',
        questionGu: 'વિસ્તાર પરથી સંખ્યા લખો: "5 દશક, 3 હજાર, 6 એકમ, 0 સો" (પાનું ૨૪)',
        questionEn: 'Write the number from expanded form: "3 Thousands, 0 Hundreds, 5 Tens, 6 Ones" (Page 24)',
        optionsGu: ['5360', '3056', '3506', '5306'],
        optionsEn: ['5360', '3056', '3506', '5306'],
        correctIndex: 1,
        explanationGu: '3 હજાર (3000) + 0 સો (0) + 5 દશક (50) + 6 એકમ (6) = 3056.',
        explanationEn: '3000 + 0 + 50 + 6 = 3056.'
      },
      {
        id: 'a5-q9',
        questionGu: '3425 માં 4 ની સ્થાનકિંમત શું થાય? (પાનું ૨૪)',
        questionEn: 'What is the place value of 4 in 3425? (Page 24)',
        optionsGu: ['4', '40', '400', '4000'],
        optionsEn: ['4', '40', '400', '4000'],
        correctIndex: 2,
        explanationGu: '3425 માં 4 એ સો (Hundreds) ના સ્થાને છે, તેથી તેની સ્થાનકિંમત 400 થાય.',
        explanationEn: 'In 3425, 4 is in the Hundreds place, so its place value is 400.'
      },
      {
        id: 'a5-q10',
        questionGu: 'નીચેનામાંથી કઈ સંખ્યા "એકી સંખ્યા" (Odd Number) છે? (પાનું ૨૫)',
        questionEn: 'Which of the following is an Odd Number (એકી સંખ્યા)? (Page 25)',
        optionsGu: ['406', '818', '173', '5786'],
        optionsEn: ['406', '818', '173', '5786'],
        correctIndex: 2,
        explanationGu: 'જે સંખ્યાનો એકમનો અંક 1, 3, 5, 7, 9 હોય તે એકી સંખ્યા કહેવાય. 173 નો એકમનો અંક 3 છે.',
        explanationEn: '173 ends in 3, so it is an odd number.'
      }
    ]
  },
  {
    id: 'fln-act-6',
    number: 6,
    category: 'NUMERACY',
    titleGu: 'પ્રવૃત્તિ ૬: સરવાળા, બાદબાકી, ગુણાકાર અને ભાગાકાર',
    titleEn: 'Activity 6: Addition, Subtraction, Multiplication & Division',
    subtitleGu: 'કાર્યપોથી પાના નં. ૨૬ થી ૨૯ ના દાખલાઓ પર આધારિત ૧૦ પ્રશ્નો',
    subtitleEn: '10 arithmetic questions directly from Workbook Pages 26–29',
    pagesRef: 'Pages 26–29',
    questions: [
      {
        id: 'a6-q1',
        questionGu: 'સરવાળો કરો: 372 + 416 = ? (પાનું ૨૬)',
        questionEn: 'Add: 372 + 416 = ? (Page 26)',
        optionsGu: ['788', '778', '798', '688'],
        optionsEn: ['788', '778', '798', '688'],
        correctIndex: 0,
        explanationGu: '372 + 416 = 788.',
        explanationEn: '372 + 416 = 788.'
      },
      {
        id: 'a6-q2',
        questionGu: 'સરવાળો કરો: 346 + 125 + 497 = ? (પાનું ૨૬)',
        questionEn: 'Add: 346 + 125 + 497 = ? (Page 26)',
        optionsGu: ['958', '968', '978', '868'],
        optionsEn: ['958', '968', '978', '868'],
        correctIndex: 1,
        explanationGu: '346 + 125 = 471; 471 + 497 = 968.',
        explanationEn: '346 + 125 + 497 = 968.'
      },
      {
        id: 'a6-q3',
        questionGu: 'બાદબાકી કરો: 975 - 342 = ? (પાનું ૨૭)',
        questionEn: 'Subtract: 975 - 342 = ? (Page 27)',
        optionsGu: ['633', '623', '643', '533'],
        optionsEn: ['633', '623', '643', '533'],
        correctIndex: 0,
        explanationGu: '975 - 342 = 633.',
        explanationEn: '975 - 342 = 633.'
      },
      {
        id: 'a6-q4',
        questionGu: 'બાદબાકી કરો: 793 - 256 = ? (પાનું ૨૭)',
        questionEn: 'Subtract: 793 - 256 = ? (Page 27)',
        optionsGu: ['547', '537', '527', '637'],
        optionsEn: ['547', '537', '527', '637'],
        correctIndex: 1,
        explanationGu: '793 - 256 = 537.',
        explanationEn: '793 - 256 = 537.'
      },
      {
        id: 'a6-q5',
        questionGu: 'ગુણાકાર કરો: 364 × 5 = ? (પાનું ૨૮)',
        questionEn: 'Multiply: 364 × 5 = ? (Page 28)',
        optionsGu: ['1800', '1820', '1720', '1920'],
        optionsEn: ['1800', '1820', '1720', '1920'],
        correctIndex: 1,
        explanationGu: '364 × 5 = 1820.',
        explanationEn: '364 × 5 = 1820.'
      },
      {
        id: 'a6-q6',
        questionGu: 'ગુણાકાર કરો: 347 × 25 = ? (પાનું ૨૮)',
        questionEn: 'Multiply: 347 × 25 = ? (Page 28)',
        optionsGu: ['8675', '8575', '8775', '8475'],
        optionsEn: ['8675', '8575', '8775', '8475'],
        correctIndex: 0,
        explanationGu: '347 × 25 = (347 × 20) + (347 × 5) = 6940 + 1735 = 8675.',
        explanationEn: '347 × 25 = 8675.'
      },
      {
        id: 'a6-q7',
        questionGu: 'ગુણાકાર કરો: 453 × 32 = ? (પાનું ૨૮)',
        questionEn: 'Multiply: 453 × 32 = ? (Page 28)',
        optionsGu: ['14486', '14496', '14596', '13496'],
        optionsEn: ['14486', '14496', '14596', '13496'],
        correctIndex: 1,
        explanationGu: '453 × 32 = 13590 + 906 = 14496.',
        explanationEn: '453 × 32 = 14496.'
      },
      {
        id: 'a6-q8',
        questionGu: 'ભાગાકાર કરો: 438 ÷ 3 = ? (પાનું ૨૯)',
        questionEn: 'Divide: 438 ÷ 3 = ? (Page 29)',
        optionsGu: ['144', '146', '148', '136'],
        optionsEn: ['144', '146', '148', '136'],
        correctIndex: 1,
        explanationGu: '438 ÷ 3 = 146.',
        explanationEn: '438 ÷ 3 = 146.'
      },
      {
        id: 'a6-q9',
        questionGu: 'ભાગાકાર કરો: 570 ÷ 5 = ? (પાનું ૨૯)',
        questionEn: 'Divide: 570 ÷ 5 = ? (Page 29)',
        optionsGu: ['112', '114', '115', '124'],
        optionsEn: ['112', '114', '115', '124'],
        correctIndex: 1,
        explanationGu: '570 ÷ 5 = 114.',
        explanationEn: '570 ÷ 5 = 114.'
      },
      {
        id: 'a6-q10',
        questionGu: 'ભાગાકાર કરો: 189 ÷ 9 = ? (પાનું ૨૯)',
        questionEn: 'Divide: 189 ÷ 9 = ? (Page 29)',
        optionsGu: ['19', '21', '22', '29'],
        optionsEn: ['19', '21', '22', '29'],
        correctIndex: 1,
        explanationGu: '189 ÷ 9 = 21 (કારણ કે 9 × 21 = 189).',
        explanationEn: '189 ÷ 9 = 21.'
      }
    ]
  },
  {
    id: 'fln-act-7',
    number: 7,
    category: 'NUMERACY',
    titleGu: 'પ્રવૃત્તિ ૭: કોયડા ઉકેલો (વ્યવહારુ દાખલા)',
    titleEn: 'Activity 7: Word Problems (Real-Life Maths)',
    subtitleGu: 'કાર્યપોથી પાના નં. ૩૦ થી ૩૨ ના કોયડા ઉકેલ આધારિત ૧૦ પ્રશ્નો',
    subtitleEn: '10 word problems directly from Workbook Pages 30–32',
    pagesRef: 'Pages 30–32',
    questions: [
      {
        id: 'a7-q1',
        questionGu: 'દાહોદના બાગમાં જાસુદના 5113 છોડ અને સૂર્યમુખીના 2117 છોડ છે, તો બાગમાં કુલ કેટલા છોડ થાય? (પાનું ૩૦)',
        questionEn: 'In Dahod garden there are 5113 hibiscus plants and 2117 sunflower plants. How many total plants are there? (Page 30)',
        optionsGu: ['7220', '7230', '7130', '7330'],
        optionsEn: ['7220', '7230', '7130', '7330'],
        correctIndex: 1,
        explanationGu: '5113 + 2117 = 7230 છોડ.',
        explanationEn: '5113 + 2117 = 7230 total plants.'
      },
      {
        id: 'a7-q2',
        questionGu: 'હંસા પાસે 3125 રૂપિયા છે અને જમના પાસે 5124 રૂપિયા છે, તો બંનેના મળીને કુલ કેટલા રૂપિયા થાય? (પાનું ૩૦)',
        questionEn: 'Hansa has ₹3125 and Jamna has ₹5124. How much money do they have together? (Page 30)',
        optionsGu: ['8249', '8239', '8349', '8149'],
        optionsEn: ['₹8249', '₹8239', '₹8349', '₹8149'],
        correctIndex: 0,
        explanationGu: '3125 + 5124 = 8249 રૂપિયા.',
        explanationEn: '3125 + 5124 = ₹8249.'
      },
      {
        id: 'a7-q3',
        questionGu: 'એક નગરમાં 1145 લીમડાનાં ઝાડ અને 2053 વડના ઝાડ છે, તો કુલ કેટલા ઝાડ થાય? (પાનું ૩૦)',
        questionEn: 'A town has 1145 neem trees and 2053 banyan trees. How many total trees are there? (Page 30)',
        optionsGu: ['3188', '3198', '3298', '3098'],
        optionsEn: ['3188', '3198', '3298', '3098'],
        correctIndex: 1,
        explanationGu: '1145 + 2053 = 3198 ઝાડ.',
        explanationEn: '1145 + 2053 = 3198 trees.'
      },
      {
        id: 'a7-q4',
        questionGu: 'એક શાળામાં 7564 વિદ્યાર્થીઓ છે, તેમાંથી 4736 છોકરાઓ છે, તો છોકરીઓની સંખ્યા કેટલી હશે? (પાનું ૩૧)',
        questionEn: 'A school has 7564 students, out of which 4736 are boys. How many girls are there? (Page 31)',
        optionsGu: ['2818', '2828', '2928', '2728'],
        optionsEn: ['2818', '2828', '2928', '2728'],
        correctIndex: 1,
        explanationGu: '7564 - 4736 = 2828 છોકરીઓ.',
        explanationEn: '7564 - 4736 = 2828 girls.'
      },
      {
        id: 'a7-q5',
        questionGu: 'એક વાડીમાં 8450 છોડ હતા, વાવાઝોડું આવતા 3796 છોડ પડી ગયા, તો વાડીમાં કેટલા છોડ વધ્યા હશે? (પાનું ૩૧)',
        questionEn: 'An orchard had 8450 plants. 3796 plants fell in a storm. How many plants remain? (Page 31)',
        optionsGu: ['4654', '4644', '4754', '4554'],
        optionsEn: ['4654', '4644', '4754', '4554'],
        correctIndex: 0,
        explanationGu: '8450 - 3796 = 4654 છોડ.',
        explanationEn: '8450 - 3796 = 4654 plants.'
      },
      {
        id: 'a7-q6',
        questionGu: 'અબજ ઓઇલ મીલમાં જાન્યુઆરીમાં 6297 અને ફેબ્રુઆરીમાં 9630 તેલના ડબ્બા પેક કર્યા, અને માર્ચમાં 8785 ડબ્બા વેચ્યા, તો હવે કેટલા ડબ્બા વધ્યા? (પાનું ૩૧)',
        questionEn: 'An oil mill packed 6297 tins in Jan and 9630 in Feb, then sold 8785 tins in March. How many tins are left? (Page 31)',
        optionsGu: ['7132', '7142', '7242', '7042'],
        optionsEn: ['7132', '7142', '7242', '7042'],
        correctIndex: 1,
        explanationGu: 'કુલ પેક: 6297 + 9630 = 15927; બાકી ડબ્બા: 15927 - 8785 = 7142.',
        explanationEn: 'Total packed: 6297 + 9630 = 15927; Remaining: 15927 - 8785 = 7142.'
      },
      {
        id: 'a7-q7',
        questionGu: 'એક બગીચામાં 115 ગુલાબના છોડ છે, આવા 9 બગીચાનાં કુલ કેટલા ગુલાબના છોડ થાય? (પાનું ૩૨)',
        questionEn: 'One garden has 115 rose plants. How many rose plants are in 9 such gardens? (Page 32)',
        optionsGu: ['1025', '1035', '1045', '935'],
        optionsEn: ['1025', '1035', '1045', '935'],
        correctIndex: 1,
        explanationGu: '115 × 9 = 1035 ગુલાબના છોડ.',
        explanationEn: '115 × 9 = 1035 rose plants.'
      },
      {
        id: 'a7-q8',
        questionGu: 'એક ટોપલામાં 45 કેરીઓ છે, આવા 16 ટોપલાની કુલ કેટલી કેરીઓ થાય? (પાનું ૩૨)',
        questionEn: 'One basket has 45 mangoes. How many mangoes are in 16 such baskets? (Page 32)',
        optionsGu: ['700', '710', '720', '730'],
        optionsEn: ['700', '710', '720', '730'],
        correctIndex: 2,
        explanationGu: '45 × 16 = 720 કેરીઓ.',
        explanationEn: '45 × 16 = 720 mangoes.'
      },
      {
        id: 'a7-q9',
        questionGu: 'એક વેપારી પાસે 2520 સફરજન છે, એક પેટીમાં 15 સફરજન સમાય, તો કેટલી પેટી ભરી શકાય? (પાનું ૩૨)',
        questionEn: 'A trader has 2520 apples. If 15 apples fit in one box, how many boxes can be filled? (Page 32)',
        optionsGu: ['158', '168', '178', '188'],
        optionsEn: ['158', '168', '178', '188'],
        correctIndex: 1,
        explanationGu: '2520 ÷ 15 = 168 પેટી.',
        explanationEn: '2520 ÷ 15 = 168 boxes.'
      },
      {
        id: 'a7-q10',
        questionGu: 'જો 561 માંથી 345 બાદ કરીએ તો કેટલા વધે? (પાનું ૨૭)',
        questionEn: 'If you subtract 345 from 561, how much remains? (Page 27)',
        optionsGu: ['206', '216', '226', '316'],
        optionsEn: ['206', '216', '226', '316'],
        correctIndex: 1,
        explanationGu: '561 - 345 = 216.',
        explanationEn: '561 - 345 = 216.'
      }
    ]
  }
];
