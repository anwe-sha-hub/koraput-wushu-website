import { FAQS_PLACEHOLDER_ITEMS } from './faqsPlaceholderData.js';

/**
 * Centralized FAQs loader for the frontend-only visitor page.
 * Connect to approved public FAQ data when the backend integration is available.
 */
export async function getFaqsList() {
  return {
    items: [...FAQS_PLACEHOLDER_ITEMS],
  };
}
