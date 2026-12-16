import { DOJOS_PLACEHOLDER_ITEMS } from './dojosPlaceholderData.js';
import { isDemoModeEnabled, getDemoDojos } from './demo/index.js';

/**
 * Centralized dojo data loader for the frontend-only visitor skeleton.
 * Keep this dataset empty until approved public dojo fields and records are confirmed.
 */
export async function getDojosList() {
  const realItems = [...DOJOS_PLACEHOLDER_ITEMS];

  const demoItems = isDemoModeEnabled()
    ? getDemoDojos().filter((dojo) => dojo.isVisible === true)
    : [];

  return {
    items: [...realItems, ...demoItems],
  };
}
