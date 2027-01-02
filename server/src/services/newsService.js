import News, { NEWS_CATEGORIES } from '../models/News.js';

const PUBLIC_PROJECTION = {
  _id: 0,
  newsId: 1,
  slug: 1,
  title: 1,
  summary: 1,
  articleBody: 1,
  category: 1,
  publishedDate: 1,
  coverImage: 1,
  authorOrPublisher: 1,
  sourceOrReference: 1,
};

function normalizeCategory(value) {
  if (value === undefined || value === null) {
    return { key: 'All', activeCategory: 'All', valid: true };
  }

  const trimmed = String(value).trim();
  if (trimmed === '' || trimmed.toLowerCase() === 'all') {
    return { key: 'All', activeCategory: 'All', valid: true };
  }

  const match = NEWS_CATEGORIES.find(
    (category) => category.toLowerCase() === trimmed.toLowerCase()
  );

  if (!match) {
    return { key: null, activeCategory: trimmed, valid: false };
  }

  return { key: match, activeCategory: match, valid: true };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPublicDTO(document) {
  return {
    newsId: document.newsId,
    slug: document.slug,
    title: document.title,
    summary: document.summary ?? '',
    articleBody: document.articleBody,
    category: document.category,
    publishedDate: document.publishedDate.toISOString().slice(0, 10),
    coverImage: document.coverImage ?? '',
    authorOrPublisher: document.authorOrPublisher ?? '',
    sourceOrReference: document.sourceOrReference ?? '',
  };
}

export async function listNews(category) {
  const normalized = normalizeCategory(category);

  if (!normalized.valid) {
    const error = new Error(
      `Invalid category. Expected one of: All, ${NEWS_CATEGORIES.join(', ')}`
    );
    error.status = 400;
    throw error;
  }

  const filter = { isPublished: true, isDemo: false };
  if (normalized.key !== 'All') {
    filter.category = normalized.key;
  }

  const documents = await News.find(filter)
    .sort({ publishedDate: -1, _id: -1 })
    .select(PUBLIC_PROJECTION)
    .lean();

  const items = documents.map(toPublicDTO);

  return {
    data: {
      items,
      categories: ['All', ...NEWS_CATEGORIES],
      activeCategory: normalized.activeCategory,
      hasInvalidFilter: false,
    },
    meta: { total: items.length },
  };
}

export async function findNewsByIdentifier(identifier) {
  const value = String(identifier ?? '').trim();

  if (!value) {
    return null;
  }

  const filter = { isPublished: true, isDemo: false };

  const bySlug = await News.findOne({ ...filter, slug: value.toLowerCase() })
    .select(PUBLIC_PROJECTION)
    .lean();
  if (bySlug) {
    return { data: toPublicDTO(bySlug), meta: { total: 1 } };
  }

  const byId = await News.findOne({
    ...filter,
    newsId: { $regex: `^${escapeRegex(value)}$`, $options: 'i' },
  })
    .select(PUBLIC_PROJECTION)
    .lean();

  if (!byId) {
    return null;
  }

  return { data: toPublicDTO(byId), meta: { total: 1 } };
}
