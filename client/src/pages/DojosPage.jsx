import { useEffect, useState } from 'react';
import { getDojosList } from '../api/dojosService.js';
import { DojoCard } from '../components/cards/DojoCard.jsx';
import { getVisitorIllustration } from '../api/visitorIllustrationData.js';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function DojosPage() {
  useDocumentTitle('Explore Dojos');
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState({
    loadedKey: '',
    items: [],
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getDojosList().then(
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
            error: 'Unable to load the dojo directory right now. Please try again.',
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
              eyebrow="Training Centres"
              title="Explore Dojos"
              subtitle="Explore public Wushu training-centre information."
            />
          </Reveal>
        </Container>
      </section>

      <section className="bg-surface-container py-10 md:py-12">
        <Container>
          {isLoading && <LoadingState message="Loading verified dojos..." />}

          {!isLoading && state.error && (
            <ErrorState
              title="Unable to load dojos"
              description={state.error}
              onRetry={() => setRetryCount((count) => count + 1)}
            />
          )}

          {!isLoading && !state.error && state.items.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {state.items.map((dojo) => (
                <DojoCard key={dojo.dojoId || dojo.name} dojo={dojo} />
              ))}
            </div>
          )}

          {!isLoading && !state.error && state.items.length === 0 && (
            <EmptyState
              title="No verified dojos published"
              description="No verified public Wushu training-centre listings are available. We do not show unconfirmed locations, contacts, schedules or photographs."
              icon="location_on"
              media={getVisitorIllustration('dojos')}
              eyebrow="Koraput training directory"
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
