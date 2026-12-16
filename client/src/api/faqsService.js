import { FAQS_PLACEHOLDER_ITEMS } from './faqsPlaceholderData.js';
import { isDemoModeEnabled, getDemoFaqs } from './demo/index.js';

/**
 * Centralized FAQs loader for the frontend-only visitor page.
 * Connect to approved public FAQ data when the backend integration is available.
 */
export async function getFaqsList() {
  const realItems = [...FAQS_PLACEHOLDER_ITEMS];

  const demoItems = isDemoModeEnabled() ? [...getDemoFaqs()] : [];

  return {
    items: [...realItems, ...demoItems],
  };
}
