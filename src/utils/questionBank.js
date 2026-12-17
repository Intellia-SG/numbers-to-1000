// ─────────────────────────────────────────────────────────────────────────────
// Question Bank — Numbers to 1000 (Grade 2 Math)
// Zero duplicate options, world-aligned topics, and full mode support
// ─────────────────────────────────────────────────────────────────────────────

export function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateDistractors(correct, min = 100, max = 1000, count = 3) {
  const d = new Set();
  let att = 0;
  while (d.size < count && att < 120) {
    att++;
    const strat = Math.floor(Math.random() * 3);
    let v;
    if (strat === 0) {
      const place = [1, 10, 100][Math.floor(Math.random() * 3)];
      v = correct + (Math.random() > 0.5 ? 1 : -1) * place;
    } else if (strat === 1 && correct < 1000) {
      const s = String(correct).padStart(3, '0').split('');
      const i = Math.floor(Math.random() * 3);
      const j = (i + 1 + Math.floor(Math.random() * 2)) % 3;
      [s[i], s[j]] = [s[j], s[i]];
      v = parseInt(s.join(''), 10);
    } else {
      v = Math.round(correct / 10) * 10 + (Math.random() > 0.5 ? 5 : -5);
    }
    if (v >= min && v <= max && v !== correct && !d.has(v)) d.add(v);
  }
  for (const offset of [-10, 10, 1, -1, 100, -100, 2, -2, 20, -20, 5, -5]) {
    const v = correct + offset;
    if (v >= min && v <= max && v !== correct && d.size < count) d.add(v);
  }
  return shuffleArray([correct, ...Array.from(d).slice(0, count)]);
}

const _ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const _teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const _tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

export function numberToWords(n) {
  if (n === 1000) return 'one thousand';
  if (n === 0) return 'zero';
  const h = Math.floor(n / 100);
  const rem = n % 100;
  const t = Math.floor(rem / 10);
  const o = rem % 10;
  let r = '';
  if (h > 0) r += _ones[h] + ' hundred';
  if (rem > 0) {
    r += h > 0 ? ' and ' : '';
    if (rem < 10) r += _ones[o];
    else if (rem < 20) r += _teens[rem - 10];
    else {
      r += _tens[t];
      if (o > 0) r += '-' + _ones[o];
    }
  }
  return r.trim();
}

function randHTO(mn, mx) {
  const safeMin = Math.max(100, mn);
  const safeMax = Math.min(999, mx);
  const v = Math.floor(Math.random() * (safeMax - safeMin + 1)) + safeMin;
  return { v, H: Math.floor(v / 100), T: Math.floor((v % 100) / 10), O: v % 10 };
}

function diffRange(d) {
  if (d === 1) return [100, 399];
  if (d === 2) return [400, 699];
  return [700, 999];
}

// ── Q1: block_read ──
function genQ1(id, world, diff) {
  const [mn, mx] = diffRange(diff);
  const { v, H, T, O } = randHTO(mn, mx);
  return {
    id,
    type: 'block_read',
    category: 'Base-Ten Blocks',
    world,
    difficulty: diff,
    hundreds: H,
    tens: T,
    ones: O,
    value: v,
    questionText: 'Look at the base-ten blocks. What number do they show?',
    visual: 'blocks',
    hint1: 'Count the big blue squares first. Each big square is 100.',
    hint2: `There ${H === 1 ? 'is' : 'are'} ${H} hundred${H !== 1 ? 's' : ''}, ${T} ten${T !== 1 ? 's' : ''}, and ${O} one${O !== 1 ? 's' : ''}.`,
    explanation: `${H}×100 = ${H * 100}, ${T}×10 = ${T * 10}, ${O}×1 = ${O}. Total = ${v}.`,
    options: generateDistractors(v),
    correctAnswer: v,
  };
}

// ── Q2: number_to_words ──
function genQ2(id, world, diff) {
  const [mn, mx] = diffRange(diff);
  const { v, H, T, O } = randHTO(mn, mx);
  const w = numberToWords(v);
  const candidateNums = generateDistractors(v, 100, 1000, 3).filter((n) => n !== v);
  const optSet = new Set([w]);
  for (const n of candidateNums) {
    optSet.add(numberToWords(n));
  }
  let fallback = 100;
  while (optSet.size < 4) {
    optSet.add(numberToWords(fallback));
    fallback += 11;
  }
  return {
    id,
    type: 'number_to_words',
    category: 'Number Words',
    world,
    difficulty: diff,
    hundreds: H,
    tens: T,
    ones: O,
    value: v,
    questionText: `Which words match the number ${v}?`,
    visual: 'sentence',
    hint1: `Start with the hundreds digit: ${H} hundred.`,
    hint2: `${H} hundred${v % 100 > 0 ? ' and ' + numberToWords(v % 100) : ''}.`,
    explanation: `${v} in words is "${w}".`,
    options: shuffleArray(Array.from(optSet).slice(0, 4)),
    correctAnswer: w,
  };
}

// ── Q3: words_to_number ──
function genQ3(id, world, diff) {
  const [mn, mx] = diffRange(diff);
  const { v, H, T, O } = randHTO(mn, mx);
  const w = numberToWords(v);
  return {
    id,
    type: 'words_to_number',
    category: 'Read & Write',
    world,
    difficulty: diff,
    hundreds: H,
    tens: T,
    ones: O,
    value: v,
    questionText: `Write the numeral for: "${w}"`,
    visual: 'sentence',
    hint1: 'Find the hundreds word first.',
    hint2: `${H} hundreds = ${H * 100}. Then add the tens (${T * 10}) and ones (${O}).`,
    explanation: `"${w}" = ${H * 100} + ${T * 10} + ${O} = ${v}.`,
    options: generateDistractors(v),
    correctAnswer: v,
  };
}

// ── Q4: place_value (fixed: strictly unique options, even for ones place!) ──
const PV_NUMS = [
  [3, 2, 1], [5, 7, 3], [6, 4, 7], [8, 0, 5], [4, 9, 2],
  [7, 3, 6], [2, 8, 4], [9, 1, 7], [3, 5, 0], [6, 7, 9],
];
function genQ4(id, world, diff, idx) {
  const [H, T, O] = PV_NUMS[idx % PV_NUMS.length];
  const v = H * 100 + T * 10 + O;
  const places = ['hundreds', 'tens', 'ones'];
  const place = places[idx % 3];
  const pv = place === 'hundreds' ? H * 100 : place === 'tens' ? T * 10 : O;
  const pd = place === 'hundreds' ? H : place === 'tens' ? T : O;

  const optSet = new Set([pv]);
  for (const cand of [pd, pd * 10, pd * 100, pv + 10, pv + 100, Math.abs(pv - 10), H * 100, T * 10, O]) {
    if (cand >= 0 && cand <= 1000 && optSet.size < 4) {
      optSet.add(cand);
    }
  }
  let extra = 1;
  while (optSet.size < 4) {
    optSet.add(extra * 10);
    extra++;
  }

  return {
    id,
    type: 'place_value',
    category: 'Place Value',
    world,
    difficulty: diff,
    hundreds: H,
    tens: T,
    ones: O,
    value: v,
    chosenPlace: place,
    chosenDigit: pd,
    questionText: `In the number ${v}, what is the value of the digit ${pd}?`,
    visual: 'chart',
    hint1: `Look at the ${place} column in the place value chart.`,
    hint2: `The digit ${pd} sits in the ${place} place.`,
    explanation: `${pd} is in the ${place} place, so its value is ${pv}.`,
    options: shuffleArray(Array.from(optSet)),
    correctAnswer: pv,
  };
}

// ── Q5: compare ──
const CMP_PAIRS = [
  [301, 310], [456, 465], [789, 798], [200, 200], [547, 574],
  [890, 809], [123, 132], [650, 605], [999, 998], [417, 714],
];
function genQ5(id, world, diff, idx) {
  const [a, b] = CMP_PAIRS[idx % CMP_PAIRS.length];
  const ans = a < b ? '<' : a > b ? '>' : '=';
  return {
    id,
    type: 'compare',
    category: 'Compare Numbers',
    world,
    difficulty: diff,
    hundreds: Math.floor(a / 100),
    tens: Math.floor((a % 100) / 10),
    ones: a % 10,
    value: a,
    numA: a,
    numB: b,
    questionText: `Compare the two numbers: ${a} ___ ${b}`,
    visual: 'compare_pair',
    hint1: `Compare the hundreds digits first: ${Math.floor(a / 100)} and ${Math.floor(b / 100)}.`,
    hint2: a === b ? 'All digits are the same! They are equal.' : a < b ? `${a} is smaller than ${b}.` : `${a} is greater than ${b}.`,
    explanation: `${a} ${ans} ${b}.`,
    options: ['<', '>', '='],
    correctAnswer: ans,
  };
}

// ── Q6: order (deduplicated options!) ──
const ORDER_SETS = [
  [120, 210, 102], [345, 435, 354], [789, 987, 879], [100, 500, 250], [234, 324, 243],
  [567, 675, 756], [890, 908, 980], [111, 999, 555], [416, 641, 164], [720, 207, 702],
];
function genQ6(id, world, diff, idx) {
  const nums = ORDER_SETS[idx % ORDER_SETS.length];
  const sorted = [...nums].sort((a, b) => a - b);
  const ansStr = sorted.join(', ');
  const perms = [
    ansStr,
    [...sorted].reverse().join(', '),
    [sorted[1], sorted[0], sorted[2]].join(', '),
    [sorted[0], sorted[2], sorted[1]].join(', '),
    [sorted[2], sorted[0], sorted[1]].join(', '),
  ];
  const optSet = new Set();
  for (const p of perms) {
    if (optSet.size < 4) optSet.add(p);
  }
  return {
    id,
    type: 'order',
    category: 'Order Numbers',
    world,
    difficulty: diff,
    hundreds: 0,
    tens: 0,
    ones: 0,
    value: nums[0],
    nums,
    questionText: `Put these numbers in order from smallest to largest:`,
    visual: 'three_numbers',
    hint1: 'Compare the hundreds digits first to find the smallest.',
    hint2: `${sorted[0]} is the smallest, and ${sorted[2]} is the largest.`,
    explanation: `Smallest to largest: ${sorted.join(' < ')}.`,
    options: shuffleArray(Array.from(optSet)),
    correctAnswer: ansStr,
  };
}

// ── Q7: pattern ──
const PATTERNS = [
  { seq: [100, 200, null, 400, 500], ans: 300, rule: 'Count by 100s' },
  { seq: [455, 460, null, 470, 475], ans: 465, rule: 'Count by 5s' },
  { seq: [920, 910, 900, null, 880], ans: 890, rule: 'Count back by 10s' },
  { seq: [150, 250, 350, null, 550], ans: 450, rule: 'Count by 100s' },
  { seq: [null, 360, 370, 380, 390], ans: 350, rule: 'Count by 10s' },
  { seq: [801, 802, 803, null, 805], ans: 804, rule: 'Count by 1s' },
  { seq: [200, 300, null, 500, 600], ans: 400, rule: 'Count by 100s' },
  { seq: [980, 970, 960, null, 940], ans: 950, rule: 'Count back by 10s' },
  { seq: [115, 125, 135, null, 155], ans: 145, rule: 'Count by 10s' },
  { seq: [700, 800, 900, null], ans: 1000, rule: 'Count by 100s' },
];
function genQ7(id, world, diff, idx) {
  const p = PATTERNS[idx % PATTERNS.length];
  const display = p.seq.map((x) => (x === null ? '___' : x)).join(', ');
  return {
    id,
    type: 'pattern',
    category: 'Counting Patterns',
    world,
    difficulty: diff,
    hundreds: 0,
    tens: 0,
    ones: 0,
    value: p.ans,
    sequence: p.seq,
    patternRule: p.rule,
    questionText: `${display}. What is the missing number?`,
    visual: 'pattern_sequence',
    hint1: 'Are the numbers going up or going down?',
    hint2: `Look at how much each step changes (${p.rule}).`,
    explanation: `Pattern rule: ${p.rule}. Missing number = ${p.ans}.`,
    options: generateDistractors(p.ans, 100, 1000),
    correctAnswer: p.ans,
  };
}

// ── Q8: expanded_form ──
const EXP_NUMS = [647, 538, 905, 712, 384, 206, 891, 450, 163, 790];
function genQ8(id, world, diff, idx) {
  const v = EXP_NUMS[idx % EXP_NUMS.length];
  const H = Math.floor(v / 100);
  const T = Math.floor((v % 100) / 10);
  const O = v % 10;
  const parts = [H > 0 ? `${H * 100}` : '', T > 0 ? `${T * 10}` : '', O > 0 ? `${O}` : ''].filter(Boolean);
  const exp = parts.join(' + ');
  return {
    id,
    type: 'expanded_form',
    category: 'Expanded Form',
    world,
    difficulty: diff,
    hundreds: H,
    tens: T,
    ones: O,
    value: v,
    questionText: `${exp} = ___`,
    visual: 'sentence',
    hint1: `Start with ${H} hundreds (${H * 100}).`,
    hint2: `Put the digits together: ${H} hundreds, ${T} tens, ${O} ones.`,
    explanation: `${exp} = ${v}.`,
    options: generateDistractors(v),
    correctAnswer: v,
  };
}

// ── Q9: decompose (interactive HTO digit picker!) ──
const DEC_NUMS = [345, 620, 809, 471, 253, 768, 134, 590, 987, 416];
function genQ9(id, world, diff, idx) {
  const v = DEC_NUMS[idx % DEC_NUMS.length];
  const H = Math.floor(v / 100);
  const T = Math.floor((v % 100) / 10);
  const O = v % 10;
  return {
    id,
    type: 'decompose',
    category: 'Place Value Split',
    world,
    difficulty: diff,
    hundreds: H,
    tens: T,
    ones: O,
    value: v,
    questionText: `Split ${v} into Hundreds, Tens, and Ones:`,
    visual: 'none',
    hint1: `Look at the first digit on the left — that is the Hundreds digit.`,
    hint2: `${v} has ${H} hundreds and ${T} tens. How many ones are left?`,
    explanation: `${v} = ${H} hundreds, ${T} tens, ${O} ones.`,
    correctAnswer: `${H},${T},${O}`,
    inputType: 'hto',
    hA: H,
    tA: T,
    oA: O,
  };
}

// ── Q10: word_problem ──
const WP_DATA = [
  { n: 'Oliver', ob: 'beads', H: 1, T: 2, O: 3 },
  { n: 'Emma', ob: 'stamps', H: 2, T: 7, O: 5 },
  { n: 'Asha', ob: 'buttons', H: 3, T: 4, O: 6 },
  { n: 'Jake', ob: 'marbles', H: 4, T: 0, O: 8 },
  { n: 'Sophie', ob: 'coins', H: 5, T: 3, O: 1 },
  { n: 'Ryan', ob: 'blocks', H: 6, T: 2, O: 9 },
  { n: 'Lily', ob: 'stickers', H: 7, T: 5, O: 0 },
  { n: 'Marcus', ob: 'books', H: 8, T: 1, O: 4 },
  { n: 'Nathan', ob: 'beads', H: 9, T: 6, O: 2 },
  { n: 'Grandpa Ben', ob: 'beads', H: 4, T: 5, O: 7 },
];
function genQ10(id, world, diff, idx) {
  const { n, ob, H, T, O } = WP_DATA[idx % WP_DATA.length];
  const v = H * 100 + T * 10 + O;
  return {
    id,
    type: 'word_problem',
    category: 'Story Problem',
    world,
    difficulty: diff,
    hundreds: H,
    tens: T,
    ones: O,
    value: v,
    characterName: n,
    objectName: ob,
    questionText: `${n} packed ${H} box${H !== 1 ? 'es' : ''} of 100 ${ob}, ${T} bag${T !== 1 ? 's' : ''} of 10 ${ob}, and ${O} loose ${ob}. How many ${ob} is that altogether?`,
    visual: 'word_problem',
    hint1: `${H} boxes × 100 = ${H * 100} ${ob}.`,
    hint2: `${H * 100} + ${T * 10} + ${O} = ?`,
    explanation: `${H}×100 = ${H * 100}, ${T}×10 = ${T * 10}, ${O}×1 = ${O}. Total = ${v}.`,
    options: generateDistractors(v),
    correctAnswer: v,
  };
}

// World-focused generator mapping so each world emphasizes its concept + mixes review
const WORLD_PRIMARY_GENS = [
  [genQ10, genQ9, genQ1],  // W0: Bead Bazaar (hundreds-tens-ones)
  [genQ1, genQ8, genQ9],   // W1: Block Island
  [genQ2, genQ3, genQ8],   // W2: Hundreds Valley
  [genQ7, genQ5, genQ1],   // W3: Pattern Plains
  [genQ4, genQ9, genQ8],   // W4: Digit Dunes
  [genQ5, genQ6, genQ4],   // W5: Number Rainforest
  [genQ6, genQ5, genQ7],   // W6: Sky Towers
  [genQ8, genQ9, genQ4],   // W7: Crystal Caves
  [genQ10, genQ1, genQ3],  // W8: The Giant Hundreds
  [genQ1, genQ2, genQ3, genQ4, genQ5, genQ6, genQ7, genQ8, genQ9, genQ10], // W9: 1000 Summit
];

const ALL_GENS = [genQ1, genQ2, genQ3, genQ4, genQ5, genQ6, genQ7, genQ8, genQ9, genQ10];

const MODE_COUNTS = {
  guided: 5,
  independent: 10,
  timed: 8,
  boss: 5,
};

export function generateSession(worldIdx = 0, modeId = 'independent') {
  const count = MODE_COUNTS[modeId] || 10;
  const diff = worldIdx < 4 ? 1 : worldIdx < 8 ? 2 : 3;
  const primary = WORLD_PRIMARY_GENS[worldIdx] || ALL_GENS;

  const list = [];
  for (let i = 0; i < count; i++) {
    // First 60% from world focus, remainder mixed across skills
    const gen = i < Math.ceil(count * 0.6)
      ? primary[i % primary.length]
      : ALL_GENS[(worldIdx + i) % ALL_GENS.length];

    // Boss battle uses MCQ-friendly questions (no slow 3-input HTO typing under 3 lives if needed, or works cleanly)
    const id = `W${worldIdx}_${modeId}_${i + 1}`;
    list.push(gen(id, worldIdx, diff, (worldIdx * 3 + i) % 10));
  }
  return shuffleArray(list);
}

// Keep backward-compatible export just in case
export function generateSessionQuestions() {
  const bank = [];
  for (let w = 0; w < 10; w++) {
    bank.push(...generateSession(w, 'independent'));
  }
  return bank;
}
