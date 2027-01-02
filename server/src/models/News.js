import { Schema, model } from 'mongoose';

export const NEWS_CATEGORIES = [
  'Announcement',
  'Competition',
  'Achievement',
  'Training',
  'General',
];

const HTML_MARKUP_PATTERN = /<\/?[a-z][^<>]*>|<!--[\s\S]*?-->|<!doctype\b[^>]*>/i;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const newsSchema = new Schema(
  {
    newsId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 200,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    articleBody: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 50000,
      validate: {
        validator: (value) => !HTML_MARKUP_PATTERN.test(value),
        message: 'articleBody must be plain text without HTML tags',
      },
    },
    category: {
      type: String,
      required: true,
      enum: NEWS_CATEGORIES,
    },
    publishedDate: {
      type: Date,
      required: true,
      set: (value) => {
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
          const date = new Date(`${value}T00:00:00.000Z`);
          return date.toISOString().slice(0, 10) === value ? date : new Date(NaN);
        }
        return value;
      },
      validate: {
        validator: (value) => value instanceof Date && !Number.isNaN(value.getTime()),
        message: 'publishedDate must be a valid date',
      },
    },
    coverImage: {
      type: String,
      trim: true,
      maxlength: 2048,
      validate: {
        validator: (value) => !value || /^(https?:\/\/|\/(?!\/)|\/$)/.test(value),
        message: 'coverImage must be an http(s) URL or a root-relative path',
      },
    },
    authorOrPublisher: {
      type: String,
      trim: true,
      maxlength: 150,
    },
    sourceOrReference: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

newsSchema.pre('validate', async function () {
  if (!this.newsId || !this.slug) {
    return;
  }

  const slug = this.slug.toLowerCase();
  const newsId = this.newsId.toLowerCase();
  const conflict = await this.constructor.exists({
    _id: { $ne: this._id },
    $or: [{ slug: newsId }, { newsId: { $regex: `^${escapeRegex(slug)}$`, $options: 'i' } }],
  });

  if (conflict) {
    this.invalidate('newsId', 'newsId and slug must not match another article identifier');
  }
});

newsSchema.index({ isPublished: 1, isDemo: 1, publishedDate: -1 });
newsSchema.index({ category: 1, isPublished: 1, isDemo: 1, publishedDate: -1 });

export default model('News', newsSchema);
