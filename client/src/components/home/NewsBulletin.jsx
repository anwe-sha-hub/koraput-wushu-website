import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDisplayDate } from '../../utils/formatters.js';
import { getNewsDetailPath } from '../../utils/newsLinks.js';

function BulletinItems({ items, duplicate = false }) {
  return (
    <ul
      aria-hidden={duplicate || undefined}
      className={`news-bulletin-sequence flex shrink-0 items-center ${duplicate ? 'news-bulletin-copy' : ''}`}
    >
      {items.map((item, index) => {
        const date = formatDisplayDate(item.publishedDate);
        return (
          <li key={`${item.newsId || item.slug || item.title}-${index}`} className="shrink-0 pr-8">
            <Link
              to={getNewsDetailPath(item)}
              tabIndex={duplicate ? -1 : undefined}
              aria-label={`${item.title}; ${item.category}${date ? `; ${date}` : ''}; read article`}
              className="inline-flex items-center gap-2 rounded-sm py-4 text-sm whitespace-nowrap text-mineral-ivory transition-colors hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
            >
              <span className="text-[10px] font-bold tracking-widest text-turmeric-yellow uppercase">
                {item.category}
              </span>
              <span className="font-semibold">{item.title}</span>
              {date && (
                <time dateTime={item.publishedDate} className="text-xs text-white/70">
                  {date}
                </time>
              )}
            </Link>
            <span className="ml-5 text-turmeric-yellow/70" aria-hidden="true">
              •
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function NewsBulletin({ items = [], isLoading = false, hasError = false }) {
  const [isPaused, setIsPaused] = useState(false);
  const publishedItems = items.filter((item) => item?.isPublished === true && item.title);

  return (
    <section
      aria-labelledby="news-bulletin-title"
      className="border-b border-petrol-teal/70 bg-petrol-teal text-mineral-ivory"
    >
      <div className="mx-auto flex min-h-16 max-w-[1360px] items-center gap-3 px-3 sm:gap-5 sm:px-5 md:px-8">
        <h2
          id="news-bulletin-title"
          className="w-20 shrink-0 text-[9px] font-bold tracking-[0.14em] text-turmeric-yellow uppercase sm:w-28 sm:text-[10px]"
        >
          News Bulletin
        </h2>

        {isLoading ? (
          <p role="status" className="min-w-0 flex-1 py-3 text-xs text-white/75">
            Loading published news…
          </p>
        ) : hasError ? (
          <div
            role="status"
            className="flex min-w-0 flex-1 items-center gap-3 py-2 text-xs text-white/75"
          >
            News updates are temporarily unavailable.
            <Link
              to="/news"
              className="shrink-0 rounded-sm font-semibold text-turmeric-yellow underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
            >
              Visit News
            </Link>
          </div>
        ) : publishedItems.length === 0 ? (
          <div
            role="status"
            className="flex min-w-0 flex-1 items-center gap-3 py-2 text-xs text-white/75"
          >
            No published news or announcements are available.
            <Link
              to="/news"
              className="shrink-0 rounded-sm font-semibold text-turmeric-yellow underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
            >
              Visit News
            </Link>
          </div>
        ) : (
          <div
            role="region"
            aria-label="Published news and announcements. Hover or focus to pause the bulletin."
            tabIndex={0}
            className="news-bulletin-window min-w-0 flex-1 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-turmeric-yellow"
          >
            <div
              data-paused={isPaused}
              className={`news-bulletin-track flex w-max ${publishedItems.length < 2 ? 'news-bulletin-static' : ''}`}
            >
              <BulletinItems items={publishedItems} />
              {publishedItems.length > 1 && <BulletinItems items={publishedItems} duplicate />}
            </div>
          </div>
        )}

        {publishedItems.length > 1 && !isLoading && !hasError && (
          <button
            type="button"
            aria-label={isPaused ? 'Resume news bulletin' : 'Pause news bulletin'}
            aria-pressed={isPaused}
            onClick={() => setIsPaused((paused) => !paused)}
            className="shrink-0 rounded-full p-2 text-mineral-ivory transition-colors hover:bg-white/10 hover:text-turmeric-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {isPaused ? 'play_arrow' : 'pause'}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
