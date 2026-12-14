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

      {/* 4. Latest News & Announcements Preview (Announcements as a News category) */}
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
        emptyTitle="News & announcements to be confirmed"
        emptyDescription="Verified association news and announcements will be published here once confirmed."
        emptyIcon="newspaper"
      />

      {/* 5. Upcoming Events Preview */}
      <PreviewSection
        id="events"
        surface="container"
        eyebrow="Calendar"
        title="Upcoming Events"
        subtitle="District championships, grading sessions, and scheduled sub-events."
        viewAllLabel="View All Events"
        viewAllTo="/events"
        items={events}
        emptyTitle="Upcoming events to be confirmed"
        emptyDescription="Confirmed association events and schedules will appear here as soon as they are announced."
        emptyIcon="event"
      />

      {/* 6. Achievements Preview */}
      <AchievementsSection achievements={achievements} />

      {/* 7. Explore Dojos Preview */}
      <PreviewSection
        id="dojos"
        surface="default"
        eyebrow="Training Centres"
        title="Explore Dojos"
        subtitle="Approved Wushu training centres across Koraput district."
        viewAllLabel="View All Dojos"
        viewAllTo="/dojos"
        items={dojos}
        emptyTitle="Dojo directory to be confirmed"
        emptyDescription="Confirmed Koraput training centres and location details will be published once verified."
        emptyIcon="location_on"
      />

      {/* 8. Gallery Preview */}
      <PreviewSection
        id="gallery"
        surface="container"
        eyebrow="Media Archive"
        title="Gallery"
        subtitle="Photo and video albums from official association events and activities."
        viewAllLabel="View Gallery"
        viewAllTo="/gallery"
        items={galleryAlbums}
        emptyTitle="Gallery albums to be confirmed"
        emptyDescription="Approved photo and video albums will be showcased here once curated."
        emptyIcon="photo_library"
      />

      {/* 9. Recognitions Section (Partners excluded until approved) */}
      <PreviewSection
        id="recognitions"
        surface="default"
        eyebrow="Affiliations"
        title="Recognitions"
        subtitle="Official recognitions and affiliations of the Koraput District Wushu Association."
        viewAllLabel="View Recognitions"
        viewAllTo="/recognitions"
        items={recognitions}
        emptyTitle="Recognitions to be confirmed"
        emptyDescription="Verified affiliation records and official recognitions will be displayed here once confirmed."
        emptyIcon="verified"
      />

      {/* 10. Contact CTA */}
      <ContactCtaSection />
    </>
  );
}
