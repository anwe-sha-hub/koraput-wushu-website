import { DOJOS_PLACEHOLDER_ITEMS } from './dojosPlaceholderData.js';

/**
 * Centralized dojo data loader for the frontend-only visitor skeleton.
 * Keep this dataset empty until approved public dojo fields and records are confirmed.
 */
export async function getDojosList() {
  return {
    items: [...DOJOS_PLACEHOLDER_ITEMS],
  };
}
