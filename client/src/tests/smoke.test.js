import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { getAssociationMembers, getAssociationProfile } from '../api/associationService.js';
import { getHomePageData } from '../api/homeService.js';
import { getNewsBySlug, getNewsList, NEWS_CATEGORIES } from '../api/newsService.js';
import { getAboutWushuContent } from '../api/wushuService.js';
import { VISITOR_ROUTES } from '../utils/navigation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '../..');

test('client entrypoint and foundation files exist', () => {
  const requiredFiles = [
    'index.html',
    'src/main.jsx',
    'src/App.jsx',
    'vite.config.js',
    'src/styles/tokens.css',
    'src/context/ThemeContext.jsx',
    'src/components/layout/MainLayout.jsx',
    'src/components/layout/Navbar.jsx',
    'src/components/layout/MobileDrawer.jsx',
    'src/components/layout/Footer.jsx',
    'src/components/layout/ShareButton.jsx',
    'src/components/common/Button.jsx',
    'src/components/common/SectionHeader.jsx',
    'src/components/common/Container.jsx',
    'src/components/common/LoadingState.jsx',
    'src/components/common/EmptyState.jsx',
    'src/components/common/ErrorState.jsx',
    'src/components/home/HeroSection.jsx',
    'src/components/home/AssociationIntroSection.jsx',
    'src/components/home/AboutWushuSection.jsx',
    'src/components/home/AchievementsSection.jsx',
    'src/components/home/PreviewSection.jsx',
    'src/components/home/ContactCtaSection.jsx',
    'src/components/home/VisitorDirectorySection.jsx',
    'src/components/cards/MemberCard.jsx',
    'src/components/cards/NewsCard.jsx',
    'src/components/cards/EventCard.jsx',
    'src/components/cards/SubEventCard.jsx',
    'src/components/cards/AchievementCard.jsx',
    'src/components/cards/RecognitionCard.jsx',
    'src/components/common/Badge.jsx',
    'src/components/common/MediaPlaceholder.jsx',
    'src/components/media/MediaFallback.jsx',
    'src/components/media/MediaFrame.jsx',
    'src/components/media/ResponsiveImage.jsx',
    'src/api/mediaService.js',
    'src/components/wushu/DisciplineSection.jsx',
    'src/pages/NewsDetailPage.jsx',
    'src/pages/EventDetailPage.jsx',
  ];

  for (const relPath of requiredFiles) {
    assert.ok(fs.existsSync(path.join(clientRoot, relPath)), `Missing ${relPath}`);
  }
});

test('all 12 approved visitor routes are wired in App.jsx and excluded items are absent', () => {
  assert.equal(VISITOR_ROUTES.length, 12);

  const appSource = fs.readFileSync(path.join(clientRoot, 'src/App.jsx'), 'utf8');
  for (const route of VISITOR_ROUTES) {
    assert.ok(appSource.includes(`path="${route.path}"`), `Missing route ${route.path} in App.jsx`);
  }

  const navLabels = VISITOR_ROUTES.map((r) => r.label.toLowerCase());
  assert.ok(!navLabels.includes('announcements'), 'Announcements must not be a separate page');
  assert.ok(!navLabels.includes('testimonials'), 'Testimonials must remain excluded');
});

test('navbar keeps branding and all mobile controls in a shrinkable responsive row', () => {
  const navbarSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/layout/Navbar.jsx'),
    'utf8'
  );

  assert.ok(navbarSource.includes('gap-2 px-3 sm:gap-4 sm:px-5 md:px-8'));
  assert.ok(navbarSource.includes('flex min-w-0 items-center gap-2'));
  assert.ok(navbarSource.includes('aria-label={isDark ?'));
  assert.ok(navbarSource.includes('<ShareButton />'));
  assert.ok(navbarSource.includes('aria-label="Open navigation menu"'));
});

test('mobile drawer removes hidden close control from tab order and restores opener focus', () => {
  const layoutSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/layout/MainLayout.jsx'),
    'utf8'
  );
  const drawerSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/layout/MobileDrawer.jsx'),
    'utf8'
  );
  const closeButton = drawerSource.match(
    /<button[\s\S]*?aria-label="Close navigation menu"[\s\S]*?<\/button>/
  )?.[0];

  assert.ok(closeButton);
  assert.match(closeButton, /tabIndex=\{isOpen \? 0 : -1\}/);
  assert.match(layoutSource, /drawerTriggerRef\.current\?\.focus\(\)/);
});

test('shared empty and error states support page-level headings without changing their defaults', () => {
  const emptyStateSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/common/EmptyState.jsx'),
    'utf8'
  );
  const errorStateSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/common/ErrorState.jsx'),
    'utf8'
  );

  assert.ok(emptyStateSource.includes("titleAs: Heading = 'h2'"));
  assert.ok(errorStateSource.includes("titleAs: Heading = 'h2'"));
  assert.ok(emptyStateSource.includes('<Heading className="font-display text-xl text-on-surface'));
  assert.ok(
    errorStateSource.includes('<Heading className="font-display text-xl text-on-surface">')
  );
});

test('visitor pages and shared components contain no visible provisional fallback copy', () => {
  const sourceDirectories = ['src/pages', 'src/components'];
  const sourceFiles = [];

  function collectSourceFiles(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        collectSourceFiles(entryPath);
      } else if (entry.name.endsWith('.jsx')) {
        sourceFiles.push(entryPath);
      }
    }
  }

  for (const directory of sourceDirectories) {
    collectSourceFiles(path.join(clientRoot, directory));
  }

  const provisionalCopy =
    /\bto be confirmed\b|\bcoming soon\b|media placeholder|sample (dojo|coach)/i;
  for (const filePath of sourceFiles) {
    const source = fs.readFileSync(filePath, 'utf8');
    assert.doesNotMatch(source, provisionalCopy, path.relative(clientRoot, filePath));
  }

  const pageSources = sourceFiles
    .filter((filePath) => filePath.includes(`${path.sep}pages${path.sep}`))
    .map((filePath) => fs.readFileSync(filePath, 'utf8'));
  assert.ok(pageSources.every((source) => !source.includes('PagePlaceholder')));
});

test('theme persistence uses kdwa-theme storage key', () => {
  const themeSource = fs.readFileSync(
    path.join(clientRoot, 'src/context/themeContextValue.js'),
    'utf8'
  );
  assert.ok(themeSource.includes("'kdwa-theme'"));
});

test('useRevealOnScroll does not recreate observer on every render', () => {
  const hookSource = fs.readFileSync(
    path.join(clientRoot, 'src/hooks/useRevealOnScroll.js'),
    'utf8'
  );
  assert.ok(!hookSource.includes('}, [isVisible, options])'));
  assert.ok(hookSource.includes('}, [isVisible])'));
});

test('homepage keeps hero copy, hides partners, and invents no unverified records', async () => {
  const heroSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/home/HeroSection.jsx'),
    'utf8'
  );
  assert.ok(heroSource.includes('THE SPIRIT OF KORAPUT.'));
  assert.ok(heroSource.includes('THE STRENGTH OF WUSHU.'));
  assert.ok(!heroSource.includes('KORAPUT, ODISHA, INDIA'));
  assert.ok(heroSource.includes('to="/about-wushu"'));
  assert.ok(heroSource.includes('to="/about-us"'));

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    const url = new URL(String(input), 'http://localhost');
    if (url.pathname === '/api/news') {
      return new Response(
        JSON.stringify({
          data: {
            items: [],
            categories: ['All'],
            activeCategory: 'All',
            hasInvalidFilter: false,
          },
          meta: { total: 0 },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      );
    }
    return new Response(JSON.stringify({ error: { message: 'Not found' } }), {
      status: 404,
      headers: { 'content-type': 'application/json' },
    });
  };

  try {
    const data = await getHomePageData();
    assert.equal(data.siteFlags.showPartners, false);
    assert.equal(data.news.length, 0);
    assert.equal(data.events.length, 0);
    assert.equal(data.achievements.length, 0);
    assert.equal(data.dojos.length, 0);
    assert.equal(data.galleryAlbums.length, 0);
    assert.equal(data.recognitions.length, 0);
    assert.equal(data.disciplines.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('home directory links visitors to published-content routes without adding records', () => {
  const directorySource = fs.readFileSync(
    path.join(clientRoot, 'src/components/home/VisitorDirectorySection.jsx'),
    'utf8'
  );
  const placeholderSource = fs.readFileSync(
    path.join(clientRoot, 'src/api/homePlaceholderData.js'),
    'utf8'
  );

  for (const route of ['/news', '/events', '/achievements', '/members', '/dojos', '/gallery']) {
    assert.ok(directorySource.includes(`to: '${route}'`));
  }
  assert.ok(directorySource.includes('verified and approved for public release'));
  // Home previews are loaded from async list services, so no duplicate placeholder
  // arrays for news/events/etc. are defined here.
  assert.ok(!placeholderSource.includes('news: []'));
  assert.ok(!placeholderSource.includes('events: []'));
  assert.ok(!placeholderSource.includes('achievements: []'));
  assert.ok(!placeholderSource.includes('dojos: []'));
  assert.ok(!placeholderSource.includes('galleryAlbums: []'));
  assert.ok(!placeholderSource.includes('recognitions: []'));
});

test('association profile and members placeholders invent no unconfirmed records', async () => {
  const profile = await getAssociationProfile();
  assert.equal(profile.associationName, 'Koraput District Wushu Association');
  assert.equal(profile.district, 'Koraput');
  assert.equal(profile.state, 'Odisha');
  assert.equal(profile.registrationNumber, '');
  assert.equal(profile.establishedYear, '');
  assert.equal(profile.officeAddress, '');
  assert.equal(profile.contactEmail, '');
  assert.equal(profile.contactPhone, '');

  const members = await getAssociationMembers();
  assert.equal(members.length, 0);
});

test('About Us enquiry copy does not promise unavailable contact access', async () => {
  const profile = await getAssociationProfile();
  const enquirySection = profile.scopeSummary.find(
    ({ title }) => title === 'Community & Enquiry Access'
  );

  assert.ok(enquirySection);
  assert.match(enquirySection.description, /currently unavailable/);
  assert.doesNotMatch(enquirySection.description, /reach the association/i);
});

test('about wushu content covers Taolu and Sanda in English without invented claims', async () => {
  const content = await getAboutWushuContent();
  const ids = content.disciplines.map((d) => d.id);
  assert.deepEqual(ids, ['taolu', 'sanda']);
  assert.ok(content.values.length >= 4);
  assert.equal(content.introduction.heroMedia.src, '');
  assert.ok(content.introduction.heroMedia.alt.length > 10);
  for (const discipline of content.disciplines) {
    assert.equal(discipline.media.src, '');
    if (discipline.id !== 'taolu') {
      assert.ok(discipline.media.alt.length > 10);
    }
  }

  const mediaSource = fs.readFileSync(
    path.join(clientRoot, 'src/assets/illustrativeMedia.js'),
    'utf8'
  );
  assert.ok(mediaSource.includes('altText:'));
  const mediaComponentSource = fs.readFileSync(
    path.join(clientRoot, 'src/components/media/ResponsiveImage.jsx'),
    'utf8'
  );
  assert.ok(mediaComponentSource.includes('object-cover'));
  assert.ok(mediaComponentSource.includes('onError'));

  const pageSource = fs.readFileSync(path.join(clientRoot, 'src/pages/AboutWushuPage.jsx'), 'utf8');
  assert.ok(pageSource.includes('#taolu'));
  assert.ok(pageSource.includes('#sanda'));

  const [taolu, sanda] = content.disciplines;
  assert.equal(taolu.media.assetKey, 'taoluWeaponsRack');
  assert.equal(sanda.media.assetKey, undefined);
  assert.ok(
    fs.existsSync(path.join(clientRoot, 'src/assets/images/wushu-traditional-weapons-rack.jpg')),
    'Missing extracted illustrative weapons asset'
  );
  assert.ok(
    fs.existsSync(path.join(clientRoot, 'src/assets/illustrativeMedia.js')),
    'Missing illustrative media registry'
  );
});

test('news service includes Announcement category, detail route, and invents no articles', async () => {
  assert.ok(NEWS_CATEGORIES.includes('Announcement'));
  assert.ok(NEWS_CATEGORIES.includes('All'));

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    const url = new URL(String(input), 'http://localhost');
    const body =
      url.pathname === '/api/news'
        ? {
            data: {
              items: [],
              categories: ['All', 'Announcement'],
              activeCategory: 'Announcement',
              hasInvalidFilter: false,
            },
            meta: { total: 0 },
          }
        : { error: { message: 'News article not found.' } };

    return new Response(JSON.stringify(body), {
      status: url.pathname === '/api/news' ? 200 : 404,
      headers: { 'content-type': 'application/json' },
    });
  };

  try {
    const { items, activeCategory } = await getNewsList({ category: 'Announcement' });
    assert.equal(activeCategory, 'Announcement');
    assert.equal(items.length, 0);

    const missing = await getNewsBySlug('non-existent-slug');
    assert.equal(missing, null);
  } finally {
    globalThis.fetch = originalFetch;
  }

  const appSource = fs.readFileSync(path.join(clientRoot, 'src/App.jsx'), 'utf8');
  assert.ok(appSource.includes('path="/news/:slug"'));
  assert.ok(appSource.includes('path="/events/:eventId"'));
});
