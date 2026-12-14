import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { Container } from './Container.jsx';
import { EmptyState } from './EmptyState.jsx';
import { SectionHeader } from './SectionHeader.jsx';

export function PagePlaceholder({
  documentTitle,
  eyebrow,
  title,
  subtitle,
  emptyTitle = 'No published content',
  emptyDescription = 'There is currently no public content available in this section.',
  icon = 'article',
  action,
}) {
  useDocumentTitle(documentTitle || title);

  return (
    <section className="py-12 md:py-16">
      <Container className="flex flex-col gap-8">
        <SectionHeader
          as="h1"
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
          action={action}
        />
        <EmptyState title={emptyTitle} description={emptyDescription} icon={icon} />
      </Container>
    </section>
  );
}
