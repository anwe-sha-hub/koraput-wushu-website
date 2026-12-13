import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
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

test('theme persistence uses kdwa-theme storage key', () => {
  const themeSource = fs.readFileSync(
    path.join(clientRoot, 'src/context/themeContextValue.js'),
    'utf8'
  );
  assert.ok(themeSource.includes("'kdwa-theme'"));
});
