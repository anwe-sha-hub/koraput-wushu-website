import { Button } from '../common/Button.jsx';
import { Container } from '../common/Container.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { LoadingState } from '../common/LoadingState.jsx';
import { Reveal } from '../common/Reveal.jsx';
import { SectionHeader } from '../common/SectionHeader.jsx';

export function PreviewSection({
  id,
  surface = 'default',
  eyebrow,
  title,
  subtitle,
  viewAllLabel,
  viewAllTo,
  items = [],
  emptyTitle = 'No published items',
  emptyDescription = 'There are currently no published items in this section.',
  emptyIcon = 'info',
  secondaryAction,
  renderItems,
  isLoading = false,
}) {
  const bgClass = surface === 'container' ? 'bg-surface-container' : 'bg-surface';

  return (
    <section id={id} className={`${bgClass} py-16 md:py-24`}>
      <Container>
        <Reveal>
          <SectionHeader
            eyebrow={eyebrow}
            title={title}
            subtitle={subtitle}
            action={
              <div className="flex flex-wrap items-center gap-3">
                {secondaryAction}
                {viewAllTo && (
                  <Button to={viewAllTo} variant="secondary" size="sm">
                    <span>{viewAllLabel}</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Button>
                )}
              </div>
            }
          />
        </Reveal>

        <Reveal stagger={1} className="mt-10">
          {isLoading ? (
            <LoadingState message="Loading..." />
          ) : items.length > 0 && renderItems ? (
            renderItems(items)
          ) : emptyTitle ? (
            <EmptyState title={emptyTitle} description={emptyDescription} icon={emptyIcon} />
          ) : null}
        </Reveal>
      </Container>
    </section>
  );
}
