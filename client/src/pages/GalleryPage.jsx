import { useEffect, useState } from 'react';
import { getGalleryAlbumsList } from '../api/galleryService.js';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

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
              description="There are currently no approved photo or video albums published."
              icon="photo_library"
              action={
                <Button to="/contact-us" variant="secondary" size="sm">
                  Contact Us
                </Button>
              }
            />
          )}
        </Container>
      </section>
    </>
  );
}
