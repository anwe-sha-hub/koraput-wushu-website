import { ABOUT_WUSHU_DISCIPLINES, HOME_PLACEHOLDER_DATA } from './homePlaceholderData.js';

/**
 * Centralized homepage data loader.
 * Will be connected to MongoDB-backed public REST endpoints in the backend integration milestone.
 */
export function getHomePageData() {
  return {
    disciplines: ABOUT_WUSHU_DISCIPLINES,
    ...HOME_PLACEHOLDER_DATA,
  };
}
