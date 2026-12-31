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
import { groupMembersByHierarchy } from '../utils/memberHierarchy.js';

function MemberGroup({
  title,
  members,
  featured = false,
  columns = 'sm:grid-cols-2 lg:grid-cols-3',
}) {
  if (members.length === 0) return null;

  return (
    <section className="mt-12 first:mt-0" aria-label={title}>
      <h2 className="mb-5 font-display text-2xl text-on-surface md:text-3xl">{title}</h2>
      <div className={`grid gap-6 ${columns}`}>
        {members.map((member, index) => (
          <MemberCard
            key={member.officialId || `${member.designation}-${member.fullName}-${index}`}
            member={member}
            featured={featured}
          />
        ))}
      </div>
    </section>
  );
}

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
              eyebrow="Association directory"
              title="Association Members"
              subtitle="Public profiles of association members and officials."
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
              eyebrow="Profiles"
              title="Members"
              subtitle="Member profiles and public contact information."
            />
          </Reveal>

          {isLoading && <LoadingState message="Loading member profiles..." />}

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
                (() => {
                  const groups = groupMembersByHierarchy(members);
                  return (
                    <div>
                      <MemberGroup
                        title="President"
                        members={groups.president}
                        featured
                        columns="grid-cols-1"
                      />
                      <MemberGroup title="Leadership team" members={groups.leadership} />
                      <MemberGroup title="Joint Secretary" members={groups.jointSecretaries} />
                      <MemberGroup title="Executive Members" members={groups.executives} />
                      <MemberGroup
                        title="Coaches and Technical Officials"
                        members={groups.coachesAndOfficials}
                      />
                      <MemberGroup title="Other Members" members={groups.otherMembers} />
                    </div>
                  );
                })()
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
