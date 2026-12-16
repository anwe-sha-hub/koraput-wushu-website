import { useEffect, useState } from 'react';
import { getAssociationMembers } from '../api/associationService.js';
import { MemberCard } from '../components/cards/MemberCard.jsx';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function MembersPage() {
  useDocumentTitle('Association Members');
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState({
    loadedKey: '',
    members: [],
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    getAssociationMembers().then(
      (members) => {
        if (!cancelled) {
          setState({ loadedKey: String(retryCount), members, error: '' });
        }
      },
      () => {
        if (!cancelled) {
          setState({
            loadedKey: String(retryCount),
            members: [],
            error: 'Unable to load association members right now. Please try again.',
          });
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const isLoading = state.loadedKey !== String(retryCount);
  const hasError = !isLoading && Boolean(state.error);
  const members = state.members;

  return (
    <>
      <section className="bg-surface py-14 md:py-20">
        <Container>
          <Reveal>
            <SectionHeader
              as="h1"
              eyebrow="Association Directory"
              title="Association Members"
              subtitle="Approved public profiles of Koraput District Wushu Association office-bearers and officials."
              action={
                <Button to="/about-us" variant="secondary" size="sm">
                  <span>About the Association</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Button>
              }
            />
          </Reveal>
        </Container>
      </section>

      <section className="bg-surface-container py-14 md:py-20">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Verified association profiles"
              title="Published Members"
              subtitle="Only approved profiles appear in this section."
            />
          </Reveal>

          {isLoading && <LoadingState message="Loading verified members..." />}

          {!isLoading && hasError && (
            <ErrorState
              title="Unable to load members"
              description={state.error}
              onRetry={() => setRetryCount((count) => count + 1)}
            />
          )}

          {!isLoading && !hasError && (
            <div className="mt-10">
              {members.length > 0 ? (
                <>
                  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {members.map((member) => (
                      <MemberCard key={member.officialId || member.fullName} member={member} />
                    ))}
                  </div>
                </>
              ) : (
                <EmptyState
                  title="No verified public member profiles"
                  description="Verified association office-bearer and official profiles are not currently published."
                  icon="badge"
                  eyebrow="Official directory"
                  action={
                    <div className="flex flex-wrap justify-center gap-3">
                      <Button to="/about-us" variant="primary" size="sm">
                        About Us
                      </Button>
                      <Button to="/contact-us" variant="secondary" size="sm">
                        Contact Us
                      </Button>
                    </div>
                  }
                />
              )}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
