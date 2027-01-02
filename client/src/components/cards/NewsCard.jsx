import { Link, useLocation } from 'react-router-dom';
import { formatDisplayDate } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';
import { MediaPlaceholder } from '../common/MediaPlaceholder.jsx';
import { getIllustrationMetadataForSource } from '../../api/visitorIllustrationData.js';

export function NewsCard({ article, featured = false }) {
  const { search } = useLocation();
  const { slug, newsId, title, summary, category, publishedDate, coverImage, authorOrPublisher } =
    article;

  const isAnnouncement = category?.toLowerCase() === 'announcement';
  const identifier = slug || newsId;
  const detailPath = identifier ? `/news/${encodeURIComponent(identifier)}` : '/news';
  const linkState = search ? { fromSearch: search } : undefined;
  const badgeVariant = isAnnouncement ? 'official' : 'primary';
  const media = coverImage ? getIllustrationMetadataForSource(coverImage) : null;
  const imageAlt = article.isDemo ? media?.altText : title;

  if (featured) {
    return (
      <article className="group min-w-0 overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm transition-colors hover:border-terracotta dark:hover:border-turmeric-yellow">
        <Link
          to={detailPath}
          state={linkState}
          className="grid items-stretch focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow lg:grid-cols-12"
        >
          {coverImage && (
            <div className="min-w-0 lg:col-span-6">
              <MediaPlaceholder
                src={coverImage}
                alt={imageAlt}
                label={category}
                icon="newspaper"
                className="h-full rounded-none border-0 shadow-none"
              />
            </div>
          )}

          <div
            className={`flex min-w-0 flex-col justify-between gap-5 p-6 md:p-8 ${coverImage ? 'lg:col-span-6' : 'lg:col-span-12'}`}
          >
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {category && <Badge variant={badgeVariant}>{category}</Badge>}
                {article.isDemo && (
                  <span className="rounded-full bg-terracotta-deep/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-terracotta-deep uppercase dark:bg-turmeric-yellow/10 dark:text-turmeric-yellow">
                    Demo
                  </span>
                )}
                {formatDisplayDate(publishedDate) && (
                  <time
                    dateTime={publishedDate || undefined}
                    className="text-xs text-on-surface-muted"
                  >
                    {formatDisplayDate(publishedDate)}
                  </time>
                )}
              </div>
              <h2 className="font-display text-2xl break-words text-on-surface transition-colors group-hover:text-terracotta-deep sm:text-3xl dark:group-hover:text-turmeric-yellow">
                {title}
              </h2>
              {summary && (
                <p className="text-sm leading-relaxed break-words text-on-surface-muted md:text-base">
                  {summary}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4 text-xs font-semibold text-terracotta-deep dark:text-turmeric-yellow">
              {authorOrPublisher && <span className="truncate">{authorOrPublisher}</span>}
              <span className="inline-flex shrink-0 items-center gap-1">
                <span>Read more</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  arrow_forward
                </span>
              </span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm transition-colors hover:border-terracotta dark:hover:border-turmeric-yellow">
      <Link
        to={detailPath}
        state={linkState}
        className="flex h-full flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
      >
        {coverImage && (
          <MediaPlaceholder
            src={coverImage}
            alt={imageAlt}
            label={category}
            icon="newspaper"
            className="rounded-none border-0 border-b shadow-none"
          />
        )}
        <div className="flex min-w-0 flex-col gap-3 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {category && <Badge variant={badgeVariant}>{category}</Badge>}
            {article.isDemo && (
              <span className="rounded-full bg-terracotta-deep/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-terracotta-deep uppercase dark:bg-turmeric-yellow/10 dark:text-turmeric-yellow">
                Demo
              </span>
            )}
            {formatDisplayDate(publishedDate) && (
              <time dateTime={publishedDate || undefined} className="text-xs text-on-surface-muted">
                {formatDisplayDate(publishedDate)}
              </time>
            )}
          </div>
          <h2 className="font-display text-xl break-words text-on-surface transition-colors group-hover:text-terracotta-deep dark:group-hover:text-turmeric-yellow">
            {title}
          </h2>
          {summary && (
            <p className="text-sm leading-relaxed break-words text-on-surface-muted">{summary}</p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border-subtle pt-3 text-xs font-semibold text-terracotta-deep dark:text-turmeric-yellow">
          <span>Read article</span>
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            arrow_forward
          </span>
        </div>
      </Link>
    </article>
  );
}
