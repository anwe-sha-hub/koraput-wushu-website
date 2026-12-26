import { normalizeMediaAsset } from './mediaService.js';

function createIllustration(filename, altText, caption, dimensions = [1200, 800]) {
  const [width, height] = dimensions;
  return {
    src: `/images/${filename}`,
    altText,
    caption,
    credit: '',
    width,
    height,
    aspectRatio: `${width} / ${height}`,
  };
}

export const VISITOR_ILLUSTRATIONS = Object.freeze({
  homeHero: createIllustration(
    'wushu-hero-practice.jpg',
    'Wushu practitioners practising beside a Koraput-inspired mountain landscape and waterfall',
    'Wushu practitioners beside a Koraput-inspired mountain landscape and waterfall.',
    [1671, 941]
  ),
  taoluForms: createIllustration(
    'taolu-forms.svg',
    'A Wushu athlete performing a Taolu sword form at sunset',
    'A Wushu athlete performing a Taolu sword form at sunset.',
    [1200, 800]
  ),
  sandaPractice: createIllustration(
    'sanda-training.svg',
    'Two athletes practising Sanda with protective equipment',
    'Two athletes practising Sanda with protective equipment.',
    [1200, 800]
  ),
  news: createIllustration(
    'news-editorial.svg',
    'Editorial illustration combining a news sheet with a stylized Wushu training scene',
    'Editorial illustration of a news sheet beside Wushu training.'
  ),
  events: createIllustration(
    'event-arena.svg',
    'A generic indoor Wushu competition platform under event lighting',
    'A generic indoor Wushu competition platform under event lighting.',
    [1200, 800]
  ),
  achievements: createIllustration(
    'achievement-trophy.svg',
    'Decorative trophy and award illustration with no result, recipient, or competition named',
    'Decorative trophy and award illustration.'
  ),
  dojos: createIllustration(
    'dojo-training-hall.svg',
    'An unoccupied generic Wushu training hall with mats and wall-mounted equipment',
    'An unoccupied generic Wushu training hall with mats and wall-mounted equipment.',
    [1200, 800]
  ),
  galleryTaolu: createIllustration(
    'gallery-taolu-practice.svg',
    'Illustration of an athlete practising a Taolu movement on a training floor',
    'Illustration of a Taolu practice concept.'
  ),
  gallerySanda: createIllustration(
    'gallery-sanda-drill.svg',
    'Illustration of a supervised-looking Sanda practice drill with protective equipment',
    'Illustration of a Sanda practice concept.'
  ),
  galleryTraining: createIllustration(
    'gallery-training-equipment.svg',
    'Illustration of an unoccupied martial arts training hall with mats and generic equipment',
    'Illustration of an unoccupied martial arts training space.'
  ),
  recognitions: createIllustration(
    'recognition-certificate.svg',
    'Neutral certificate and medallion illustration without an organization name or official emblem',
    'Neutral illustration of a certificate and medallion.'
  ),
  koraputHills: createIllustration(
    'koraput-hills-illustration.svg',
    'Green hill ridges and forest canopies inspired by the Koraput region',
    'Green hill ridges and forest canopies inspired by the Koraput region.',
    [1200, 800]
  ),
  koraputWaterfall: createIllustration(
    'koraput-waterfall-illustration.svg',
    'A waterfall among green hills inspired by the Koraput region',
    'A waterfall among green hills inspired by the Koraput region.',
    [1200, 800]
  ),
  demoProfile: {
    src: '/images/demo-profile-placeholder.svg',
    altText: 'Generic illustrated profile silhouette',
    caption: '',
    credit: '',
    width: 480,
    height: 360,
    aspectRatio: '4 / 3',
  },
});

export function getVisitorIllustration(key) {
  return normalizeMediaAsset(VISITOR_ILLUSTRATIONS[key]);
}
