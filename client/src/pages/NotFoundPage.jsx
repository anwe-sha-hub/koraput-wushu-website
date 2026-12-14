import { Button } from '../components/common/Button.jsx';
import { Container } from '../components/common/Container.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <section className="bg-surface py-14 md:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeader
          as="h1"
          eyebrow="404"
          title="Page not found"
          subtitle="That address does not match a page on this website."
        />
        <EmptyState
          title="Try another page"
          description="Use the site navigation or return to the homepage."
          icon="explore_off"
          action={
            <Button to="/" variant="primary">
              Return Home
            </Button>
          }
        />
      </Container>
    </section>
  );
}
