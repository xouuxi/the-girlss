/** What the press prints between two chapters: the page it leaves, then the page it brings. */
export const TRANSITIONS = {
  toCompany: {
    side: -1,
    exit: { page: 3, quote: 'Now let’s put one very famous label to the test.' },
    arrival: {
      page: 4,
      kicker: 'H&M',
      title: 'Who is H&M?',
      image: 'runway',
      standfirst:
        'A Swedish company born in 1947, now one of the giants of fashion. When a giant makes a promise, millions of shoppers hear it.',
    },
  },
  toData: {
    side: 1,
    exit: { page: 4, quote: 'Words can be vague. Surely numbers don’t lie?' },
    arrival: {
      page: 5,
      kicker: 'Data & court',
      title: 'When data tells another story.',
      image: 'studio',
      standfirst:
        'The Higg Index, built by the Sustainable Apparel Coalition, estimates the impact of clothing: water, greenhouse gases. H&M used this kind of data to inform shoppers. In 2022, it became a scandal.',
    },
  },
} as const;
