import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NEWS_CATEGORIES, getNewsList, normalizeCategory } from '../api/newsService.js';
import { getVisitorIllustration } from '../api/visitorIllustrationData.js';
import { NewsDemoCarousel } from '../components/news/NewsDemoCarousel.jsx';
import { NewsCard } from '../components/cards/NewsCard.jsx';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

function getEmptyCopy(category) {
  if (category === 'Announcement') {
    return {
      title: 'No published announcements',
      description:
        'There are no verified announcements available in this category. Official notices will appear here when approved for publication.',
      icon: 'campaign',
    };
  }
  if (category !== 'All') {
    return {
      title: `No published ${category.toLowerCase()} updates`,
      description: `There are no verified ${category.toLowerCase()} updates available in this category.`,
      icon: 'newspaper',
    };
  }
  return {
    title: 'No published news or announcements',
    description:
      'No verified association updates or announcements are available yet. This page is reserved for official news approved for public release.',
    icon: 'newspaper',
  };
}

export function NewsPage() {
  useDocumentTitle('News & Announcements');
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = normalizeCategory(searchParams.get('category'));
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${activeCategory}:${retryCount}`;
  const [state, setState] = useState({ loadedKey: '', items: [], error: '' });

  useEffect(() => {
    let cancelled = false;

    getNewsList({ category: activeCategory }).then(
      ({ items }) => {
        if (!cancelled) {
          setState({ loadedKey: requestKey, items, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: requestKey,
            items: [],
            error: 'Unable to load news updates right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [activeCategory, requestKey]);

  function handleCategoryChange(category) {
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  }

  const isLoading = state.loadedKey !== requestKey;
  const items = !isLoading && !state.error ? state.items : [];
  const [featuredArticle, ...remainingArticles] = items;
  const emptyCopy = getEmptyCopy(activeCategory);

  return (
    <>
      <section className="bg-surface pt-12 pb-8 md:pt-16 md:pb-10">
        <Container>
          <Reveal>
            <SectionHeader
              as="h1"
              eyebrow="District Updates"
              title="News & Announcements"
              subtitle="Official association updates, competition news, achievements, training notices and important announcements from across Koraput district."
            />

            <div
              role="group"
              aria-label="Filter news by category"
              className="mt-6 flex flex-wrap gap-2.5"
            >
              {NEWS_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleCategoryChange(category)}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-turmeric-yellow ${
                      isSelected
                        ? 'border-petrol-teal bg-petrol-teal text-white shadow-xs dark:border-turmeric-yellow dark:bg-turmeric-yellow dark:text-dark-background'
                        : 'border-border-subtle bg-surface-elevated text-on-surface hover:border-petrol-teal/60 hover:bg-surface-container dark:hover:border-turmeric-yellow/70 dark:hover:bg-surface-container'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-surface-container py-10 md:py-12">
        <Container>
          <NewsDemoCarousel />

          {isLoading && <LoadingState message="Loading news and announcements..." />}

          {!isLoading && state.error && (
            <ErrorState
              title="Unable to load news"
              description={state.error}
              onRetry={() => setRetryCount((n) => n + 1)}
            />
          )}

          {!isLoading && !state.error && items.length === 0 && (
            <EmptyState
              title={emptyCopy.title}
              description={emptyCopy.description}
              icon={emptyCopy.icon}
              media={getVisitorIllustration('news')}
              eyebrow="Association news"
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  {activeCategory !== 'All' && (
                    <Button variant="primary" size="sm" onClick={() => handleCategoryChange('All')}>
                      View All Categories
                    </Button>
                  )}
                  <Button to="/events" variant="secondary" size="sm">
                    Events
                  </Button>
                  <Button to="/about-us" variant="ghost" size="sm">
                    About Us
                  </Button>
                  <Button to="/contact-us" variant="ghost" size="sm">
                    Contact Us
                  </Button>
                </div>
              }
            />
          )}

          {!isLoading && !state.error && items.length > 0 && (
            <div className="flex flex-col gap-8">
              {featuredArticle && <NewsCard article={featuredArticle} featured />}

              {remainingArticles.length > 0 && (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {remainingArticles.map((article) => (
                    <NewsCard key={article.slug || article.newsId} article={article} />
                  ))}
                </div>
              )}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
