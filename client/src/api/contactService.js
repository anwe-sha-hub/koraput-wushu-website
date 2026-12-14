import { CONTACT_PLACEHOLDER_ITEMS } from './contactPlaceholderData.js';

/**
 * Centralized Contact Us data loader for the frontend-only visitor skeleton.
 * Keep this dataset empty until approved public contact channels are confirmed.
 */
export async function getContactChannelsList() {
  return {
    items: [...CONTACT_PLACEHOLDER_ITEMS],
  };
}
