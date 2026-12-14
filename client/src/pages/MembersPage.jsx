import { getAssociationMembers } from '../api/associationService.js';
import { MemberCard } from '../components/cards/MemberCard.jsx';
import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Reveal } from '../components/common/Reveal.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function MembersPage() {
  useDocumentTitle('Association Members');
  const members = getAssociationMembers();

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
            {members.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((member) => (
                  <MemberCard key={member.officialId || member.fullName} member={member} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Office-bearers & members to be confirmed"
                description="Confirmed names, designations, and approved biographies of association officials will be published here once verified."
                icon="badge"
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
          </Reveal>
        </Container>
      </section>
    </>
  );
}
