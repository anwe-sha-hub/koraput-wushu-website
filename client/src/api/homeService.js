import { ABOUT_WUSHU_DISCIPLINES, HOME_PLACEHOLDER_DATA } from './homePlaceholderData.js';
import { getNewsList } from './newsService.js';
import { getEventsList } from './eventsService.js';
import { getGalleryAlbumsList } from './galleryService.js';
import { getRecognitionsList } from './recognitionsService.js';
import { getAchievementsList } from './achievementsService.js';
import { getDojosList } from './dojosService.js';
import { isDemoModeEnabled, getDemoAchievements } from './demo/index.js';

/**
 * Maximum number of records rendered in each homepage preview section.
 */
export const HOME_PREVIEW_LIMIT = 3;

/**
 * Centralized homepage data loader.
 * Loads every homepage preview from the same async services used by the full
 * list pages. Will connect to MongoDB-backed public REST endpoints in the
 * backend integration milestone.
 */
export async function getHomePageData() {
  const [
    newsResult,
    eventsResult,
    galleryResult,
    recognitionsResult,
    achievementsResult,
    dojosResult,
  ] = await Promise.all([
    getNewsList(),
    getEventsList({ status: 'Upcoming' }),
    getGalleryAlbumsList(),
    getRecognitionsList(),
    getAchievementsList(),
    getDojosList(),
  ]);

  return {
    disciplines: ABOUT_WUSHU_DISCIPLINES,
    ...HOME_PLACEHOLDER_DATA,
    news: newsResult.items
      .sort((a, b) => new Date(b.publishedDate || 0) - new Date(a.publishedDate || 0))
      .slice(0, HOME_PREVIEW_LIMIT),
    newsBulletin: newsResult.items.filter((item) => item?.isPublished === true),
    events: eventsResult.items.slice(0, HOME_PREVIEW_LIMIT),
    galleryAlbums: galleryResult.items.slice(0, HOME_PREVIEW_LIMIT),
    recognitions: recognitionsResult.items.slice(0, HOME_PREVIEW_LIMIT),
    achievements: achievementsResult.items.slice(0, HOME_PREVIEW_LIMIT),
    dojos: dojosResult.items.slice(0, HOME_PREVIEW_LIMIT),
    demoAchievements: isDemoModeEnabled() ? getDemoAchievements() : [],
  };
}
