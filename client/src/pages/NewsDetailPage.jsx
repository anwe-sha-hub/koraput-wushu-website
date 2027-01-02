import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { getNewsBySlug } from '../api/newsService.js';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { MediaPlaceholder } from '../components/common/MediaPlaceholder.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDisplayDate, isSafeHttpUrl } from '../utils/formatters.js';
import { getIllustrationMetadataForSource } from '../api/visitorIllustrationData.js';

export function NewsDetailPage() {
  const { slug } = useParams();
  const location = useLocation();
  const backToNewsPath = location.state?.fromSearch ? `/news${location.state.fromSearch}` : '/news';
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${slug || ''}:${retryCount}`;
  const [state, setState] = useState({ loadedKey: '', article: null, error: '' });

  useEffect(() => {
    let cancelled = false;

    getNewsBySlug(slug).then(
      (article) => {
        if (!cancelled) {
          setState({ loadedKey: requestKey, article: article || null, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: requestKey,
            article: null,
            error: 'Unable to load this news update right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [slug, requestKey]);

  const isLoading = state.loadedKey !== requestKey;
  const article = !isLoading && !state.error ? state.article : null;
  useDocumentTitle(article?.title || 'News Article');

  const paragraphs =
    typeof article?.articleBody === 'string'
      ? article.articleBody
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

  return (
    <section className="bg-surface py-14 md:py-20">
      <Container>
        <div className="mb-8">
          <Button to={backToNewsPath} variant="secondary" size="sm">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to News</span>
          </Button>
        </div>

        {isLoading && <LoadingState message="Loading news update..." />}

        {!isLoading && state.error && (
          <ErrorState
            titleAs="h1"
            title="Unable to load news article"
            description={state.error}
            onRetry={() => setRetryCount((n) => n + 1)}
          />
        )}

        {!isLoading && !state.error && !article && (
          <EmptyState
            titleAs="h1"
            title="News article unavailable"
            description="This association news record is not available for public viewing. Return to the official news archive or explore other visitor information."
            icon="newspaper"
            eyebrow="News archive"
            action={
              <>
                <Button to={backToNewsPath} variant="primary" size="sm">
                  Browse News
                </Button>
                <Button to="/events" variant="secondary" size="sm">
                  Events
                </Button>
                <Button to="/about-us" variant="ghost" size="sm">
                  About Us
                </Button>
              </>
            }
          />
        )}

        {!isLoading && !state.error && article && (
          <article className="mx-auto flex max-w-3xl flex-col gap-6 rounded-2xl border border-border-subtle bg-surface-elevated p-6 break-words shadow-sm md:p-10">
            <div className="flex flex-wrap items-center gap-3">
              {article.category && (
                <Badge
                  variant={
                    article.category.toLowerCase() === 'announcement' ? 'official' : 'primary'
                  }
                >
                  {article.category}
                </Badge>
              )}
              {article.isDemo && (
                <span className="rounded-full bg-terracotta-deep/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-terracotta-deep uppercase dark:bg-turmeric-yellow/10 dark:text-turmeric-yellow">
                  Demo
                </span>
              )}
              {formatDisplayDate(article.publishedDate) && (
                <time
                  dateTime={article.publishedDate || undefined}
                  className="text-xs font-medium text-on-surface-muted"
                >
                  {formatDisplayDate(article.publishedDate)}
                </time>
              )}
              {article.authorOrPublisher && (
                <span className="text-xs text-on-surface-muted">
                  &bull; {article.authorOrPublisher}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl leading-tight text-on-surface sm:text-4xl">
              {article.title}
            </h1>

            {article.summary && (
              <p className="text-base leading-relaxed text-on-surface-muted">{article.summary}</p>
            )}

            {article.coverImage && (
              <MediaPlaceholder
                src={article.coverImage}
                alt={
                  article.isDemo
                    ? getIllustrationMetadataForSource(article.coverImage).altText
                    : article.title
                }
                icon="newspaper"
              />
            )}

            <div className="space-y-4 border-t border-border-subtle pt-6 text-base leading-relaxed text-on-surface">
              {paragraphs.length > 0 &&
                paragraphs.map((paragraph, idx) => <p key={idx}>{paragraph}</p>)}
            </div>

            {article.sourceOrReference && (
              <div className="border-t border-border-subtle pt-4 text-xs text-on-surface-muted">
                <span className="font-semibold text-on-surface">Reference: </span>
                {isSafeHttpUrl(article.sourceOrReference) ? (
                  <a
                    href={article.sourceOrReference}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all underline hover:text-terracotta-deep dark:hover:text-turmeric-yellow"
                  >
                    {article.sourceOrReference}
                  </a>
                ) : (
                  <span>{article.sourceOrReference}</span>
                )}
              </div>
            )}
          </article>
        )}
      </Container>
    </section>
  );
}
