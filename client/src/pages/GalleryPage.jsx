import { useEffect, useState } from 'react';
import { getGalleryAlbumsList } from '../api/galleryService.js';
import { getVisitorIllustration } from '../api/visitorIllustrationData.js';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { MediaFrame } from '../components/media/MediaFrame.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const galleryIllustrations = [
  { title: 'Taolu practice', media: getVisitorIllustration('galleryTaolu') },
  { title: 'Sanda drills', media: getVisitorIllustration('gallerySanda') },
  { title: 'Training spaces', media: getVisitorIllustration('galleryTraining') },
];

export function GalleryPage() {
  useDocumentTitle('Gallery');
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState({
    loadedKey: '',
    items: [],
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getGalleryAlbumsList().then(
      ({ items }) => {
        if (!cancelled) {
          setState({ loadedKey: String(retryCount), items, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: String(retryCount),
            items: [],
            error: 'Unable to load the gallery right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const isLoading = state.loadedKey !== String(retryCount);

  return (
    <>
      <section className="bg-surface pt-12 pb-8 md:pt-16 md:pb-10">
        <Container>
          <Reveal>
            <SectionHeader
              as="h1"
              eyebrow="Media"
              title="Gallery"
              subtitle="Browse published photo and video albums from association events and activities."
            />
          </Reveal>
        </Container>
      </section>

      <section className="bg-surface py-10 md:py-12">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Illustrative previews"
              title="Wushu training themes"
              subtitle="These original illustrations provide general visual context only. They are not Koraput Wushu Association photographs, event records, or gallery albums."
            />
          </Reveal>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {galleryIllustrations.map(({ title, media }, index) => (
              <Reveal key={title} stagger={(index % 3) + 1}>
                <article className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated shadow-sm">
                  <MediaFrame
                    media={media}
                    className="rounded-none border-0 shadow-none"
                    frameClassName="aspect-[3/2] w-full"
                    sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
                  />
                  <h2 className="px-5 py-4 font-display text-lg text-on-surface">{title}</h2>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-surface-container py-10 md:py-12">
        <Container>
          {isLoading && <LoadingState message="Loading verified gallery albums..." />}

          {!isLoading && state.error && (
            <ErrorState
              title="Unable to load gallery"
              description={state.error}
              onRetry={() => setRetryCount((count) => count + 1)}
            />
          )}

          {!isLoading && !state.error && state.items.length === 0 && (
            <EmptyState
              title="No approved gallery albums"
              description="No association photos or videos are approved for public display yet. Media will appear here only after publication and usage permission are confirmed."
              icon="photo_library"
              eyebrow="Approved association media"
              action={
                <>
                  <Button to="/about-wushu" variant="secondary" size="sm">
                    About Wushu
                  </Button>
                  <Button to="/contact-us" variant="ghost" size="sm">
                    Contact Us
                  </Button>
                </>
              }
            />
          )}
        </Container>
      </section>
    </>
  );
}
