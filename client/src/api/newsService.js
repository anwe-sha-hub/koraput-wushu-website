import { NEWS_CATEGORIES as SOURCE_NEWS_CATEGORIES } from './newsPlaceholderData.js';
import { isDemoModeEnabled, getDemoNews } from './demo/index.js';

const NEWS_CATEGORIES = ['All', ...SOURCE_NEWS_CATEGORIES.filter((category) => category !== 'All')];

function readEnv(name) {
  if (typeof import.meta.env === 'object' && import.meta.env !== null) {
    return import.meta.env[name];
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env[name];
  }
  return undefined;
}

const API_BASE_URL = String(readEnv('VITE_API_BASE_URL') || '').replace(/\/+$/, '');

export class NewsApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'NewsApiError';
    this.status = status;
  }
}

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

export function normalizeNewsItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    newsId: raw.newsId ?? '',
    slug: raw.slug ?? '',
    title: raw.title ?? '',
    summary: raw.summary ?? '',
    articleBody: raw.articleBody ?? '',
    category: raw.category ?? '',
    publishedDate: raw.publishedDate ?? '',
    coverImage: raw.coverImage ?? '',
    authorOrPublisher: raw.authorOrPublisher ?? '',
    sourceOrReference: raw.sourceOrReference ?? '',
    isDemo: raw.isDemo === true,
  };
}

async function requestNews(path, { allow404 = false } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new NewsApiError('Unable to reach the news service. Please try again.', 0);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      throw new NewsApiError('Unable to load news updates.', response.status);
    }
    throw new NewsApiError('Unable to read the news response.', response.status);
  }

  if (!response.ok) {
    if (allow404 && response.status === 404) {
      return null;
    }
    throw new NewsApiError(
      payload?.error?.message || 'Unable to load news updates.',
      response.status
    );
  }

  return { payload };
}

export async function getNewsList({ category = 'All' } = {}) {
  const activeCategory = normalizeCategory(category);

  if (isDemoModeEnabled()) {
    return {
      items: filterNewsItems(getDemoNews(), activeCategory),
      categories: NEWS_CATEGORIES,
      activeCategory,
      hasInvalidFilter: false,
    };
  }

  const query = new URLSearchParams();
  if (activeCategory !== 'All') {
    query.set('category', activeCategory);
  }
  const suffix = query.toString() ? `?${query.toString()}` : '';

  const result = await requestNews(`/api/news${suffix}`);
  if (!result) {
    throw new NewsApiError('Unable to load news updates.', 0);
  }

  const data = result.payload?.data;
  if (!data || !Array.isArray(data.items)) {
    throw new NewsApiError('Unable to load news updates.', 0);
  }

  return {
    // The public list endpoint only returns published records.
    items: data.items
      .map(normalizeNewsItem)
      .filter(Boolean)
      .map((item) => ({ ...item, isPublished: true })),
    categories:
      Array.isArray(data.categories) && data.categories.includes('All')
        ? data.categories
        : NEWS_CATEGORIES,
    activeCategory: data.activeCategory || activeCategory,
    hasInvalidFilter: data.hasInvalidFilter === true,
  };
}

export async function getNewsBySlug(identifier) {
  const trimmed = String(identifier ?? '').trim();
  if (!trimmed) return null;

  if (isDemoModeEnabled()) {
    return findNewsItemBySlug(getDemoNews(), trimmed);
  }

  const encoded = encodeURIComponent(trimmed);
  const result = await requestNews(`/api/news/${encoded}`, { allow404: true });
  if (!result) return null;

  const article = result.payload?.data;
  if (!article) return null;
  return normalizeNewsItem(article);
}

export { NEWS_CATEGORIES };
