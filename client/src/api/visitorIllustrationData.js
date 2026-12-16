import { normalizeMediaAsset } from './mediaService.js';

const illustrationCredit = 'Original vector illustration; not an association photograph.';

function createIllustration(filename, altText, caption) {
  return {
    src: `/images/${filename}`,
    altText,
    caption,
    credit: illustrationCredit,
    width: 1200,
    height: 800,
    aspectRatio: '3 / 2',
  };
}

export const VISITOR_ILLUSTRATIONS = Object.freeze({
  homeHero: createIllustration(
    'wushu-hero-training.svg',
    'Illustration of a Wushu athlete practising a low Taolu stance against a stylized mountain backdrop',
    'Illustrative Wushu artwork; not a photograph of Koraput or an association athlete.'
  ),
  taoluForms: createIllustration(
    'taolu-forms.svg',
    'Illustration of a Wushu athlete performing a balanced Taolu form',
    'Illustrative Taolu artwork; not an association training photograph.'
  ),
  sandaPractice: createIllustration(
    'sanda-training.svg',
    'Illustration of two athletes practising controlled Sanda sparring with protective equipment',
    'Illustrative Sanda artwork; not a photograph of an association bout.'
  ),
  news: createIllustration(
    'news-editorial.svg',
    'Editorial illustration combining a news sheet with a stylized Wushu training scene',
    'Illustrative editorial artwork; no news report or association event is depicted.'
  ),
  events: createIllustration(
    'event-arena.svg',
    'Illustration of a generic indoor martial arts platform under event lighting',
    'Illustrative event setting; not a Koraput venue or association event.'
  ),
  achievements: createIllustration(
    'achievement-trophy.svg',
    'Decorative trophy and award illustration with no result, recipient, or competition named',
    'Decorative award illustration; it does not represent an association achievement or medal record.'
  ),
  dojos: createIllustration(
    'dojo-training-hall.svg',
    'Illustration of a generic Wushu training hall with practice mats and an athlete in a stance',
    'Illustrative training hall; not a verified Koraput dojo or location.'
  ),
  galleryTaolu: createIllustration(
    'gallery-taolu-practice.svg',
    'Illustration of an athlete practising a Taolu movement on a training floor',
    'Illustrative Taolu concept; not an association gallery photograph.'
  ),
  gallerySanda: createIllustration(
    'gallery-sanda-drill.svg',
    'Illustration of a supervised-looking Sanda practice drill with protective equipment',
    'Illustrative Sanda concept; not an association gallery photograph.'
  ),
  galleryTraining: createIllustration(
    'gallery-training-equipment.svg',
    'Illustration of an unoccupied martial arts training hall with mats and generic equipment',
    'Illustrative training-space concept; not a photographed association facility.'
  ),
  recognitions: createIllustration(
    'recognition-certificate.svg',
    'Neutral certificate and medallion illustration without an organization name or official emblem',
    'Neutral illustrative recognition artwork; it does not depict a real affiliation, certificate, or award.'
  ),
  koraputHills: createIllustration(
    'koraput-hills-illustration.svg',
    'Illustration of layered green hill ridges and forest canopies inspired by the Koraput region',
    'Illustrative regional landscape inspired by Koraput; not a documentary photograph or an association venue.'
  ),
  koraputWaterfall: createIllustration(
    'koraput-waterfall-illustration.svg',
    'Illustration of a waterfall among green hills inspired by the Koraput region',
    'Illustrative regional landscape inspired by Koraput; not a documentary photograph or an association venue.'
  ),
  demoProfile: {
    src: '/images/demo-profile-placeholder.svg',
    altText: 'Generic illustrated profile silhouette used for DEMO DATA, not a real person',
    caption: 'DEMO DATA • Illustrative profile placeholder, not a real person.',
    credit: illustrationCredit,
    width: 480,
    height: 360,
    aspectRatio: '4 / 3',
  },
});

export function getVisitorIllustration(key) {
  return normalizeMediaAsset(VISITOR_ILLUSTRATIONS[key]);
}
