import { Button } from '../components/common/Button.jsx';
import { PagePlaceholder } from '../components/common/PagePlaceholder.jsx';

export function HomePage() {
  return (
    <PagePlaceholder
      documentTitle="Home"
      eyebrow="Koraput District Wushu Association"
      title="Visitor Website Foundation"
      subtitle="The layout, navigation, theme system, and approved visitor routes are ready. Homepage sections and verified content will be added in the next milestone."
      emptyTitle="Homepage sections pending next milestone"
      emptyDescription="No unverified association history, athletes, achievements, or images are shown here."
      icon="home"
      action={
        <div className="flex flex-wrap gap-3">
          <Button to="/about-us" variant="primary">
            About Us
          </Button>
          <Button to="/contact-us" variant="secondary">
            Contact Us
          </Button>
        </div>
      }
    />
  );
}
