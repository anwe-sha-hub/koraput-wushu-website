import { getHomePageData } from '../api/homeService.js';
import { Button } from '../components/common/Button.jsx';
import { AboutWushuSection } from '../components/home/AboutWushuSection.jsx';
import { AchievementsSection } from '../components/home/AchievementsSection.jsx';
import { AssociationIntroSection } from '../components/home/AssociationIntroSection.jsx';
import { ContactCtaSection } from '../components/home/ContactCtaSection.jsx';
import { HeroSection } from '../components/home/HeroSection.jsx';
import { PreviewSection } from '../components/home/PreviewSection.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function HomePage() {
  useDocumentTitle('Home');
  const { disciplines, news, events, achievements, dojos, galleryAlbums, recognitions } =
    getHomePageData();

  return (
    <>
      {/* 1. Cinematic Hero */}
      <HeroSection />

      {/* 2. Association Introduction */}
      <AssociationIntroSection />

      {/* 3. About Wushu Preview */}
      <AboutWushuSection disciplines={disciplines} />

      {news.length > 0 && (
        <PreviewSection
          id="news"
          surface="default"
          eyebrow="Updates"
          title="Latest News & Announcements"
          subtitle="Official association updates, competition notices, and announcements."
          viewAllLabel="View All News"
          viewAllTo="/news"
          secondaryAction={
            <Button to="/news?category=Announcement" variant="ghost" size="sm">
              Announcements
            </Button>
          }
          items={news}
        />
      )}

      {events.length > 0 && (
        <PreviewSection
          id="events"
          surface="container"
          eyebrow="Calendar"
          title="Upcoming Events"
          subtitle="District championships, grading sessions, and scheduled sub-events."
          viewAllLabel="View All Events"
          viewAllTo="/events"
          items={events}
        />
      )}

      {achievements.length > 0 && <AchievementsSection achievements={achievements} />}

      {dojos.length > 0 && (
        <PreviewSection
          id="dojos"
          surface="default"
          eyebrow="Training Centres"
          title="Explore Dojos"
          subtitle="Approved Wushu training centres across Koraput district."
          viewAllLabel="View All Dojos"
          viewAllTo="/dojos"
          items={dojos}
        />
      )}

      {galleryAlbums.length > 0 && (
        <PreviewSection
          id="gallery"
          surface="container"
          eyebrow="Media Archive"
          title="Gallery"
          subtitle="Photo and video albums from official association events and activities."
          viewAllLabel="View Gallery"
          viewAllTo="/gallery"
          items={galleryAlbums}
        />
      )}

      {recognitions.length > 0 && (
        <PreviewSection
          id="recognitions"
          surface="default"
          eyebrow="Affiliations"
          title="Recognitions"
          subtitle="Official recognitions and affiliations of the Koraput District Wushu Association."
          viewAllLabel="View Recognitions"
          viewAllTo="/recognitions"
          items={recognitions}
        />
      )}

      {/* 10. Contact CTA */}
      <ContactCtaSection />
    </>
  );
}
