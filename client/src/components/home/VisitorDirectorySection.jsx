import { Link } from 'react-router-dom';
import { Container } from '../common/Container.jsx';
import { Reveal } from '../common/Reveal.jsx';
import { SectionHeader } from '../common/SectionHeader.jsx';

const DIRECTORY_LINKS = [
  {
    label: 'News & Announcements',
    description: 'Published association updates and notices.',
    to: '/news',
    icon: 'newspaper',
  },
  {
    label: 'Events',
    description: 'Official event information and sub-events.',
    to: '/events',
    icon: 'event',
  },
  {
    label: 'Achievements',
    description: 'Verified competition results and honours.',
    to: '/achievements',
    icon: 'emoji_events',
  },
  {
    label: 'Association Members',
    description: 'Approved public profiles of officials.',
    to: '/members',
    icon: 'groups',
  },
  {
    label: 'Explore Dojos',
    description: 'Confirmed public training-centre listings.',
    to: '/dojos',
    icon: 'sports_martial_arts',
  },
  {
    label: 'Gallery',
    description: 'Approved association photo and video albums.',
    to: '/gallery',
    icon: 'photo_library',
  },
  {
    label: 'Recognitions',
    description: 'Verified recognitions and affiliations.',
    to: '/recognitions',
    icon: 'verified',
  },
];

export function VisitorDirectorySection() {
  return (
    <section className="bg-surface py-14 md:py-20">
      <Container>
        <Reveal>
          <SectionHeader
            eyebrow="Visitor directory"
            title="Explore association information"
            subtitle="These sections publish association records only when verified and approved for public release."
          />
        </Reveal>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DIRECTORY_LINKS.map((item, index) => (
            <Reveal key={item.to} stagger={(index % 4) + 1}>
              <Link
                to={item.to}
                className="group flex h-full min-h-36 flex-col justify-between rounded-2xl border border-border-subtle bg-surface-elevated p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-terracotta/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-yellow dark:hover:border-turmeric-yellow/50"
              >
                <span
                  className="material-symbols-outlined text-[24px] text-terracotta transition-colors group-hover:text-petrol-teal dark:text-turmeric-yellow dark:group-hover:text-turmeric-tint"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="mt-5">
                  <span className="block font-display text-lg text-on-surface">{item.label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-on-surface-muted">
                    {item.description}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
