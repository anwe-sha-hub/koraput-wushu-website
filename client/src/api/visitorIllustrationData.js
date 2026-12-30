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
    'taolu-forms-illustration.jpg',
    'A Wushu athlete performing a Taolu sword form at sunset',
    'A Wushu athlete performing a Taolu sword form at sunset.',
    [1536, 1024]
  ),
  sandaPractice: createIllustration(
    'sanda-practice-illustration.jpg',
    'Two athletes practising Sanda with protective equipment',
    'Two athletes practising Sanda with protective equipment.',
    [1536, 1024]
  ),
  news: createIllustration(
    'event-platform-illustration.jpg',
    'A generic indoor Wushu competition platform under event lighting',
    'A generic indoor Wushu competition platform under event lighting.',
    [1672, 941]
  ),
  events: createIllustration(
    'event-platform-illustration.jpg',
    'A generic indoor Wushu competition platform under event lighting',
    'A generic indoor Wushu competition platform under event lighting.',
    [1672, 941]
  ),
  achievements: createIllustration(
    'achievement-trophy.svg',
    'Decorative trophy and award illustration with no result, recipient, or competition named',
    'Decorative trophy and award illustration.'
  ),
  dojos: createIllustration(
    'dojo-hall-illustration.jpg',
    'An unoccupied generic Wushu training hall with mats and wall-mounted equipment',
    'An unoccupied generic Wushu training hall with mats and wall-mounted equipment.',
    [1672, 941]
  ),
  galleryTaolu: createIllustration(
    'taolu-forms-illustration.jpg',
    'Illustration of an athlete practising a Taolu movement on a training floor',
    'Photographic illustration of a Taolu practice concept.',
    [1536, 1024]
  ),
  gallerySanda: createIllustration(
    'sanda-practice-illustration.jpg',
    'Illustration of a supervised-looking Sanda practice drill with protective equipment',
    'Photographic illustration of a Sanda practice concept.',
    [1536, 1024]
  ),
  galleryTraining: createIllustration(
    'dojo-hall-illustration.jpg',
    'Illustration of an unoccupied martial arts training hall with mats and generic equipment',
    'Photographic illustration of an unoccupied martial arts training space.',
    [1672, 941]
  ),
  recognitions: createIllustration(
    'recognition-certificate.svg',
    'Neutral certificate and medallion illustration without an organization name or official emblem',
    'Neutral illustration of a certificate and medallion.'
  ),
  koraputHills: createIllustration(
    'koraput-hills-landscape.jpg',
    'Green hill ridges and forest canopies inspired by the Koraput region',
    'Green hill ridges and forest canopies inspired by the Koraput region.',
    [1672, 941]
  ),
  koraputWaterfall: createIllustration(
    'koraput-waterfall-illustration.jpg',
    'A waterfall among green hills inspired by the Koraput region',
    'A waterfall among green hills inspired by the Koraput region.',
    [1672, 941]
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

export function getIllustrationMetadataForSource(src) {
  if (typeof src !== 'string' || !src.trim()) return normalizeMediaAsset(null);
  const asset = Object.values(VISITOR_ILLUSTRATIONS).find((item) => item.src === src.trim());
  return normalizeMediaAsset(asset);
}
