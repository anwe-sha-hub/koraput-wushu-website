# Visitor Website Roadmap

This roadmap covers the public visitor-facing website only. Admin Dashboard, Admin Authentication, RBAC UI, and CMS editors are deferred to a later project phase. The current repository has a React visitor application with local placeholder and gated demo data; production visitor content is not yet connected to MongoDB-backed APIs.

## Implemented foundation

### Milestone 1: Design system, routing, and application shell — implemented

- Tailwind CSS 4 is installed and configured through the Vite plugin. Theme tokens and class-based dark mode are present.
- React Router is installed and the visitor routes are wired in `client/src/App.jsx`.
- The theme context, visitor layout, navigation, mobile drawer, footer, share action, and Vite API proxy are configured.
- The server exposes the health route. This does not mean visitor content APIs or database-backed pages are complete.
- `npm run ci` runs lint, format checks, the source-file size check, tests, and the client production build.

## Approved scope and genuinely unresolved settings

These decisions are settled and should not be reopened as pending scope questions:

- About Wushu is in scope and uses English descriptions for Taolu and Sanda.
- Announcements are a category within News.
- Testimonials are excluded from the current visitor scope.
- Partners and sponsors remain hidden until approved.

The following public settings still need explicit confirmation before they are exposed:

- Whether dojo training timings and contact person/phone may be shown publicly.
- Which Contact Us channels are enabled, and what platform-level Share metadata should be used.

Association facts, records, and documentary media also require verification before publication. Unconfirmed content stays empty or clearly marked as unconfirmed; illustrative artwork is not association evidence.

## Remaining milestones

### Milestone 2: Visitor backend data models and public APIs — not implemented

The server currently has database connection and health foundations, but no visitor content models or collection APIs. Implement the approved MongoDB models and public read endpoints, visibility filtering, safe projections, pagination where appropriate, and the validated enquiry endpoint. Add server tests for those contracts before connecting the client.

### Milestone 3: Connect visitor pages to approved content — partially implemented

The Home page and visitor information/list pages, shared cards, loading/error/empty states, and local async services are present. The pages currently use placeholder data and gated demo records. Connect them to the Milestone 2 APIs, retain neutral empty states for unavailable verified content, and expose only approved settings and records.

### Milestone 4: Complete collection and nested media workflows — partially implemented

News and event listing/detail interfaces, event sub-event presentation, achievement and dojo pages, and gallery album cards exist. Complete and connect the remaining nested gallery album detail and photo/video lightbox workflow, then verify all collection filters and detail routes against public API records. Do not treat the current placeholder-backed UI as end-to-end database integration.

### Milestone 5: Release readiness — pending

- Inspect screenshots at 375px, 768px, and 1280px or wider in light and dark themes, including reduced-motion behavior.
- Complete keyboard and accessibility checks across menus, forms, filters, and media interactions.
- Run production and live API/database smoke checks after backend integration.
- Keep `npm run ci` passing and complete a fresh review before release.

Automated tests and a production build currently pass. Those checks do not replace browser screenshots or live database verification.
