/**
 * Temporary placeholder data for the visitor homepage prior to MongoDB API integration.
 * Kept strictly separate from production content per AGENTS.md.
 * Do not invent association facts, athletes, medal counts, events, dojos, or external images.
 */

export const ABOUT_WUSHU_DISCIPLINES = [
  {
    id: 'taolu',
    name: 'Taolu',
    englishLabel: 'Choreographed Forms',
    summary:
      'Individual and group martial arts routines combining balance, agility, precision, and traditional or modern movement sequences.',
    focusPoints: [
      'Bare-hand and apparatus form categories',
      'Judged on technical accuracy, posture, and rhythm',
    ],
    assetKey: 'taoluWeaponsRack',
    anchor: '/about-wushu#taolu',
  },
  {
    id: 'sanda',
    name: 'Sanda',
    englishLabel: 'Sport Sparring',
    summary:
      'Full-contact, rules-regulated combat sport integrating striking, defensive footwork, and controlled throws on a competition platform.',
    focusPoints: [
      'Weight-category bouts under protective gear',
      'Combines kicking, punching, and takedown technique',
    ],
    anchor: '/about-wushu#sanda',
  },
];

export const HOME_PLACEHOLDER_DATA = {
  // Empty arrays ensure zero invented records; UI renders designed empty/"To be confirmed" states.
  news: [],
  events: [],
  achievements: [],
  dojos: [],
  galleryAlbums: [],
  recognitions: [],
  siteFlags: {
    showPartners: false,
  },
};
