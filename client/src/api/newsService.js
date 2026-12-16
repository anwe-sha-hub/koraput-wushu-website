import { NEWS_CATEGORIES, NEWS_PLACEHOLDER_ITEMS } from './newsPlaceholderData.js';
import { isDemoModeEnabled, getDemoNews } from './demo/index.js';

export function normalizeCategory(category) {
  if (!category || typeof category !== 'string') return 'All';
  const match = NEWS_CATEGORIES.find(
    (item) => item.toLowerCase() === category.trim().toLowerCase()
  );
  return match || 'All';
}

export function filterNewsItems(sourceItems = [], category = 'All') {
  const activeCategory = normalizeCategory(category);
  const published = sourceItems.filter((item) => item?.isPublished === true);
  const filtered =
    activeCategory === 'All'
      ? published
      : published.filter(
          (item) => (item.category || '').toLowerCase() === activeCategory.toLowerCase()
        );

  return [...filtered].sort(
    (a, b) => new Date(b.publishedDate || 0) - new Date(a.publishedDate || 0)
  );
}

export function findNewsItemBySlug(sourceItems = [], slug) {
  if (!slug || typeof slug !== 'string') return null;
  const trimmed = slug.trim();
  if (!trimmed) return null;

  const match = sourceItems.find(
    (item) => item?.isPublished === true && (item.slug === trimmed || item.newsId === trimmed)
  );
  return match || null;
}

/**
 * Centralized News loader.
 * Will connect to MongoDB-backed GET /api/news and GET /api/news/:slug in the backend milestone.
 */
export async function getNewsList({ category = 'All' } = {}) {
  const activeCategory = normalizeCategory(category);
  const realItems = filterNewsItems(NEWS_PLACEHOLDER_ITEMS, activeCategory);
  const demoItems = isDemoModeEnabled()
    ? getDemoNews().filter((item) => item.isPublished === true)
    : [];
  const items = [...realItems, ...demoItems];

  return {
    items,
    categories: NEWS_CATEGORIES,
    activeCategory,
    hasInvalidFilter: false,
  };
}

export async function getNewsBySlug(slug) {
  const realArticle = findNewsItemBySlug(NEWS_PLACEHOLDER_ITEMS, slug);
  if (realArticle) return realArticle;

  if (isDemoModeEnabled()) {
    const demoArticle = getDemoNews().find(
      (item) => item.isPublished === true && (item.slug === slug || item.newsId === slug)
    );
    return demoArticle || null;
  }

  return null;
}

export { NEWS_CATEGORIES };
