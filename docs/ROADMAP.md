# Visitor-Facing Implementation Roadmap

This roadmap covers **only the visitor-facing website** (Phase 7 milestones per the Software Development SOP). Admin Dashboard, Admin Authentication, RBAC UI, and CMS are deferred to a later round.

---

## Pending Scope Decisions (Confirm Before Building Gated Items)
1. **About Wushu**: Include `About Wushu` (Taolu & Sanda) in Milestone 3, or defer?
2. **Announcements**: Represent as a category in `News` (consolidated baseline) or a separate page?
3. **Testimonials**: Exclude from Milestone 3 (unapproved in consolidated docs) or include?
4. **Partners / Sponsors**: Show on Homepage and/or Recognitions page?
5. **Dojo Public Fields**: Confirm whether training timings and contact person/phone are public.
6. **Contact Us Options**: Confirm which contact channels (form, email, phone, address, social) are active.
7. **Confirmed Content & Media**: Supply verified text, logo, and photos/videos; unconfirmed items remain `"To be confirmed"` or empty states.

---

## Milestone 1 — Design System, Routing & Application Shell
**Goal**: Establish the visual foundation and navigation shell without page-level business logic.
- Configure Tailwind CSS in `client/` with Stitch colour, typography (`DM Serif Display`, `DM Sans`, `Material Symbols Outlined`), spacing, radius, and dark-mode (`class`) tokens.
- Add `react-router-dom` and route skeleton in `client/src/App.jsx`.
- Implement `ThemeContext` (`kdwa-theme` persistence), `MainLayout`, `Navbar` (fixed visitor menu), `MobileDrawer`, `Footer`, and `ShareButton` + toast.
- Configure Vite `/api` proxy to `http://localhost:4000` and enable `cors` (`CLIENT_URI`) + 404/error middleware in `server/`.
- **Done when**: Theme toggle, mobile drawer, share toast, routing skeleton, and `/api/health` through Vite proxy all work; `npm run ci` passes.

## Milestone 2 — Visitor Backend Data Models & Public APIs
**Goal**: Store all visitor content in MongoDB from day one with safe public read/enquiry endpoints.
- Create Mongoose models (with indexes and `isVisible` flags): `AssociationProfile`, `SiteConfig`, `Member`, `NewsPost`, `Event`, `SubEvent`, `GalleryAlbum`, `GalleryMedia`, `Achievement`, `Dojo`, `Recognition`, `Faq`, `Enquiry`.
- Implement read-only public controllers/routes (`GET /api/profile`, `/api/config`, `/api/members`, `/api/news`, `/api/events`, `/api/events/:slug`, `/api/gallery/albums`, `/api/gallery/albums/:slug`, `/api/achievements`, `/api/dojos`, `/api/recognitions`, `/api/faqs`).
- Implement `POST /api/enquiries` with backend validation, consent check, and rate limiting.
- Add a non-inventive seed script using `"To be confirmed"` placeholders where official data is pending.
- **Done when**: Automated `server/tests/` cover public `GET` visibility filtering and `POST /api/enquiries` validation; `npm run ci` passes.

## Milestone 3 — Homepage & Core Informational Pages
**Goal**: Deliver the primary landing experience and core informational pages connected to live APIs.
- Build `HomePage` sections (Hero, Association Intro, News Highlights, Upcoming Events, Verified Achievements, Dojos Preview, Gallery Preview, Recognitions/Partners controlled by `SiteConfig`, Contact CTA).
- Build `AboutUsPage`, `MembersPage` (Association Members & Officials), `RecognitionsPage`, `FaqsPage`, and `ContactUsPage` (public contact info + enquiry form).
- Gate pending sections (`AboutWushu`, `Testimonials`) behind `SiteConfig` flags if needed.
- **Done when**: All pages render loading, empty/`"To be confirmed"`, and live DB states cleanly with zero invented content; `npm run ci` passes.

## Milestone 4 — Collection & Nested Detail Pages
**Goal**: Complete all remaining Core visitor pages with filtering and nested detail views.
- Build `NewsPage` (with category filtering including `Announcement`).
- Build `EventsPage` and `EventDetailPage` displaying nested **Sub-events**.
- Build `GalleryPage` (albums/sub-galleries) and `AlbumDetailPage` with `GalleryLightbox` supporting both **photos and videos** + keyboard navigation.
- Build `AchievementsPage` and `DojosPage`.
- **Done when**: Nested sub-events and photo/video sub-galleries work end-to-end; `npm run ci` passes.

## Milestone 5 — Accessibility, Performance & Release Readiness
**Goal**: Final visitor-experience verification across devices and browsers.
- Responsive QA at `375px`, `768px`, and `1280px+` in both light and dark modes.
- Accessibility audit (keyboard navigation, ARIA attributes, focus rings, `prefers-reduced-motion`).
- Production build & live MongoDB smoke verification.
- **Done when**: All milestone tests pass, fresh-session review has zero Must-fix items, and `npm run ci` passes.
