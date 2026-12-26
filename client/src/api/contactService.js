import { CONTACT_PLACEHOLDER_ITEMS } from './contactPlaceholderData.js';
import { getDemoContactChannels, isDemoModeEnabled } from './demo/index.js';

/**
 * Centralized Contact Us data loader for the frontend-only visitor skeleton.
 * Keep this dataset empty until approved public contact channels are confirmed.
 */
export async function getContactChannelsList() {
  const demoItems = isDemoModeEnabled()
    ? getDemoContactChannels().filter((channel) => channel.isPublished === true)
    : [];

  return {
    items: [...CONTACT_PLACEHOLDER_ITEMS, ...demoItems],
  };
}
