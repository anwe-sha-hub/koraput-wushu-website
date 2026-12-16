import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getVisitorIllustration } from '../../api/visitorIllustrationData.js';
import { isDemoModeEnabled, getDemoNews } from '../../api/demo/index.js';
import { MediaFrame } from '../media/MediaFrame.jsx';

export function NewsDemoCarousel() {
  const [demoEnabled] = useState(isDemoModeEnabled);
  const trackRef = useRef(null);

  if (!demoEnabled) {
    return null;
  }

  const demoArticles = getDemoNews();

  function scrollTrack(direction) {
    const track = trackRef.current;
    if (!track) return;

    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.82, 280),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }

  return (
    <section aria-labelledby="news-demo-title" className="mb-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-terracotta-deep uppercase dark:text-turmeric-yellow">
            DEMO DATA • not association news
          </p>
          <h2
            id="news-demo-title"
            className="mt-1 font-display text-2xl text-on-surface sm:text-3xl"
          >
            News card preview
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-on-surface-muted">
            Illustrative examples show the future layout only. They are not announcements or
            published association updates.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Scroll demo news backward"
            onClick={() => scrollTrack(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-surface-elevated text-on-surface transition-colors hover:border-petrol-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal dark:hover:border-turmeric-yellow dark:focus-visible:ring-turmeric-yellow"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <button
            type="button"
            aria-label="Scroll demo news forward"
            onClick={() => scrollTrack(1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-surface-elevated text-on-surface transition-colors hover:border-petrol-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal dark:hover:border-turmeric-yellow dark:focus-visible:ring-turmeric-yellow"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-4 scroll-smooth motion-reduce:scroll-auto"
        aria-label="Demo news cards; swipe or use the scroll buttons"
        tabIndex={0}
      >
        {demoArticles.map((article) => {
          const media = getVisitorIllustration('news');

          return (
            <article
              key={article.slug}
              className="w-[min(84vw,22rem)] shrink-0 snap-start overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm sm:w-[20rem] lg:w-[22rem]"
            >
              <MediaFrame
                media={media}
                className="rounded-none border-0 shadow-none"
                frameClassName="aspect-[3/2] w-full"
                sizes="(min-width: 1024px) 352px, 84vw"
              />
              <div className="flex min-h-52 flex-col p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-petrol-teal/10 px-3 py-1 text-[10px] font-semibold tracking-wider text-petrol-teal uppercase dark:bg-turmeric-yellow/10 dark:text-turmeric-yellow">
                    {article.category}
                  </span>
                  <span className="text-[10px] font-semibold text-terracotta-deep dark:text-turmeric-yellow">
                    DEMO DATA
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl leading-snug text-on-surface">
                  {article.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-on-surface-muted">
                  {article.summary}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
                  <span className="text-xs text-on-surface-muted">{article.publishedDate}</span>
                  <Link
                    to={`/news/${encodeURIComponent(article.slug)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-petrol-teal underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow dark:text-turmeric-yellow"
                  >
                    Read demo
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
