// data/recap.js — 3-Question Grade 2 Conceptual Recap for Reflect Phase

export const RECAP_QUESTIONS = [
  {
    id: 'recap_1',
    prompt: 'In the number 503, what is the value of the digit 5?',
    options: [
      { text: '500 (five hundreds)', correct: true },
      { text: '50 (five tens)', correct: false },
      { text: '5 (five ones)', correct: false },
      { text: '5,000', correct: false },
    ],
    explanation: 'The digit 5 sits in the Hundreds place, so its value is 500!',
  },
  {
    id: 'recap_2',
    prompt: 'Grandpa Ben has 4 boxes of 100 beads, 0 bags of 10, and 7 loose beads. How do we write that number?',
    options: [
      { text: '47', correct: false },
      { text: '470', correct: false },
      { text: '407', correct: true },
      { text: '704', correct: false },
    ],
    explanation: 'We put 0 in the Tens column as a placeholder so 4 hundreds and 7 ones reads 407!',
  },
  {
    id: 'recap_3',
    prompt: 'On a number line going up by 100s — 700, 800, 900, ___ — which number comes next?',
    options: [
      { text: '910', correct: false },
      { text: '1,000', correct: true },
      { text: '950', correct: false },
      { text: '890', correct: false },
    ],
    explanation: 'Ten hundreds make 1,000! Counting up by 100 from 900 lands right on 1,000.',
  },
];
