import { useEffect, useState } from 'react';
import { getHomePageData } from '../api/homeService.js';
import { Button } from '../components/common/Button.jsx';
import { AboutWushuSection } from '../components/home/AboutWushuSection.jsx';
import { AssociationIntroSection } from '../components/home/AssociationIntroSection.jsx';
import { ContactCtaSection } from '../components/home/ContactCtaSection.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { HeroSection } from '../components/home/HeroSection.jsx';
import { NewsCard } from '../components/cards/NewsCard.jsx';
import { EventCard } from '../components/cards/EventCard.jsx';
import { AchievementCard } from '../components/cards/AchievementCard.jsx';
import { RecognitionCard } from '../components/cards/RecognitionCard.jsx';
import { PreviewSection } from '../components/home/PreviewSection.jsx';
import { VisitorDirectorySection } from '../components/home/VisitorDirectorySection.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const EMPTY_SECTIONS = {
  news: [],
  events: [],
  achievements: [],
  dojos: [],
  galleryAlbums: [],
  recognitions: [],
};

export function HomePage() {
  useDocumentTitle('Home');
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = String(retryCount);
  const [state, setState] = useState({
    loadedKey: '',
    ...EMPTY_SECTIONS,
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getHomePageData().then(
      (data) => {
        if (!cancelled) {
          setState({ loadedKey: requestKey, ...data, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: requestKey,
            ...EMPTY_SECTIONS,
            error: 'Unable to load homepage updates right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const isLoading = state.loadedKey !== requestKey;
  const hasError = !isLoading && Boolean(state.error);
  const {
    disciplines = [],
    news = [],
    events = [],
    achievements = [],
    dojos = [],
    galleryAlbums = [],
    recognitions = [],
  } = state;

  return (
    <>
      {/* 1. Cinematic Hero */}
      <HeroSection />

      {/* 2. Association Introduction */}
      <AssociationIntroSection />

      {/* 3. About Wushu Preview */}
      <AboutWushuSection disciplines={disciplines} />

      {!hasError && (
        <>
          <PreviewSection
            id="news"
            surface="default"
            eyebrow="Updates"
            title="Latest News & Announcements"
            subtitle="Official association updates, competition notices, and announcements."
            viewAllLabel="View All News"
            viewAllTo="/news"
            isLoading={isLoading}
            items={news}
            renderItems={(items) => (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((article) => (
                  <NewsCard key={article.slug || article.newsId} article={article} />
                ))}
              </div>
            )}
            secondaryAction={
              <Button to="/news?category=Announcement" variant="ghost" size="sm">
                Announcements
              </Button>
            }
          />

          <PreviewSection
            id="events"
            surface="container"
            eyebrow="Calendar"
            title="Upcoming Events"
            subtitle="District championships, grading sessions, and scheduled sub-events."
            viewAllLabel="View All Events"
            viewAllTo="/events"
            isLoading={isLoading}
            items={events}
            renderItems={(items) => (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((event) => (
                  <EventCard key={event.eventId} event={event} />
                ))}
              </div>
            )}
          />

          <PreviewSection
            id="achievements"
            surface="default"
            eyebrow="Verified Honours"
            title="Achievements"
            subtitle="Verified competition results representing the association."
            viewAllLabel="View Achievements"
            viewAllTo="/achievements"
            isLoading={isLoading}
            items={achievements}
            renderItems={(items) => (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((achievement) => (
                  <AchievementCard key={achievement.achievementId} achievement={achievement} />
                ))}
              </div>
            )}
          />

          <PreviewSection
            id="dojos"
            surface="default"
            eyebrow="Training Centres"
            title="Explore Dojos"
            subtitle="Approved Wushu training centres across Koraput district."
            viewAllLabel="View All Dojos"
            viewAllTo="/dojos"
            isLoading={isLoading}
            items={dojos}
          />

          <PreviewSection
            id="gallery"
            surface="container"
            eyebrow="Media Archive"
            title="Gallery"
            subtitle="Photo and video albums from official association events and activities."
            viewAllLabel="View Gallery"
            viewAllTo="/gallery"
            isLoading={isLoading}
            items={galleryAlbums}
          />

          <PreviewSection
            id="recognitions"
            surface="default"
            eyebrow="Affiliations"
            title="Recognitions"
            subtitle="Official recognitions and affiliations of the Koraput District Wushu Association."
            viewAllLabel="View Recognitions"
            viewAllTo="/recognitions"
            isLoading={isLoading}
            items={recognitions}
            renderItems={(items) => (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((recognition) => (
                  <RecognitionCard
                    key={recognition.recordId || recognition.title}
                    recognition={recognition}
                  />
                ))}
              </div>
            )}
          />
        </>
      )}

      {hasError && (
        <ErrorState
          title="Unable to load homepage updates"
          description={state.error}
          onRetry={() => setRetryCount((n) => n + 1)}
        />
      )}

      {/* 9. Visitor Directory */}
      <VisitorDirectorySection />

      {/* 10. Contact CTA */}
      <ContactCtaSection />
    </>
  );
}
