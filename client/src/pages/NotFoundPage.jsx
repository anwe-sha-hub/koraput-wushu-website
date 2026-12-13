import { Button } from '../components/common/Button.jsx';
import { PagePlaceholder } from '../components/common/PagePlaceholder.jsx';

export function NotFoundPage() {
  return (
    <PagePlaceholder
      documentTitle="Page Not Found"
      eyebrow="404"
      title="Page Not Found"
      subtitle="The requested page could not be found."
      emptyTitle="Nothing at this address"
      emptyDescription="Use the navigation menu or return to the homepage."
      icon="explore_off"
      action={
        <Button to="/" variant="primary">
          Return Home
        </Button>
      }
    />
  );
}
