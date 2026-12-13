import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { Container } from './Container.jsx';
import { EmptyState } from './EmptyState.jsx';
import { SectionHeader } from './SectionHeader.jsx';

export function PagePlaceholder({
  documentTitle,
  eyebrow,
  title,
  subtitle,
  emptyTitle = 'To be confirmed',
  emptyDescription = 'This section is prepared in the visitor foundation. Verified content will be added in the next milestone.',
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
