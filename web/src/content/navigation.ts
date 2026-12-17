/** [section id, label] of the nav bar */
export const LINKS = [
  ['top', 'Cover'],
  ['contents', 'Contents'],
  ['greenwashing', 'Greenwashing'],
  ['hm', 'H&M'],
  ['proof', 'Data'],
  ['balance', 'Verdict'],
  ['shop', 'Shop smarter'],
];

/** [section id, title, page] of the "Inside" box on the front page */
export const INSIDE = [
  ['greenwashing', 'Greenwashing', 3],
  ['hm', 'Who is H&M?', 4],
  ['proof', 'Data & court', 5],
  ['shop', 'Shop smarter', 6],
] as const;

/** [section id, question, picture] of the table of contents: the thread of the story */
export const CONTENTS = [
  ['greenwashing', 'What is greenwashing?', 'braid'],
  ['signs', 'How do you catch it?', 'studio'],
  ['hm', 'Why look at H&M?', 'runway'],
  ['conscious', 'What did H&M promise?', 'crouch'],
  ['proof', 'Do the numbers hold up?', 'glasses'],
  ['tshirt', 'What has really changed?', 'jeans'],
  ['balance', 'Is H&M really green?', 'green'],
  ['shop', 'What can you do?', 'friperie'],
];

/** pictures flipping in the cover window */
export const REEL = ['walk', 'glasses', 'jeans', 'green', 'crouch', 'runway', 'cover'];
