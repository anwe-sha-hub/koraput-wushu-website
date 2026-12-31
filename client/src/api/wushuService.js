import { ABOUT_WUSHU_CONTENT } from './wushuPlaceholderData.js';

/**
 * Centralized About Wushu content loader.
 * Ready to connect to a MongoDB-backed endpoint in the backend integration milestone.
 */
export async function getAboutWushuContent() {
  return ABOUT_WUSHU_CONTENT;
}
