# AGENTS.md — Koraput District Wushu Association Website

Read this file at the start of every session. These rules apply to all code, documentation, and reviews in this repository.

---

## 1. Project Overview & Scope

- **Product**: Public-facing website for the **Koraput District Wushu Association (KDWA)**, Odisha, India.
- **Purpose**: Provide an official online presence for visitors (parents, athletes, media, sponsors, and the public) to explore the association, news, events (and sub-events), gallery albums (photos and videos), verified achievements, Koraput dojos, association members/officials, recognitions, FAQs, and contact/enquiry channels.
- **What This Is Not**: Not a training-centre management, student/fee/attendance, or championship-scoring platform.
- **Current Status**: The visitor-facing React application, routing, reusable page components, and placeholder/demo presentation are implemented. Visitor MongoDB models and public content APIs remain future work; see [docs/ROADMAP.md](docs/ROADMAP.md).
- **Current Milestone Scope (Visitor-Only)**:
  - Build **only** the public visitor-facing website first.
  - **Do not** build Admin Dashboard, Admin Authentication, RBAC UI, or CMS editors in the visitor milestones.
  - **Do not** invent association history, office-bearers, athletes, medal counts, dojo addresses, or images. Unconfirmed fields must remain empty or marked `"To be confirmed"`.
- **Approved Scope & Reconciled Decisions**:
  - **About Wushu (Taolu and Sanda)**: Reconciled with the latest approved visitor page requirements; present using **English terminology only** (e.g., standard discipline names Taolu and Sanda with clear English descriptions, avoiding unverified or non-English terminology).
  - **Announcements**: Must be implemented as a **category inside `News`**, not a separate page.
  - **Testimonials**: Must remain **excluded** from the current visitor scope.
  - **Share Website**: Visitor-facing share action, kept separate from platform-level metadata settings.
  - **Partners / Sponsors**: Keep configurable via settings and **do not display them until approved**.
- **Pending Configuration Items (Require Explicit Confirmation)**:
  - Public display of Dojo training timings and contact person/phone
  - Contact Us channel toggles and platform-level Share metadata settings

---

## 2. Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS 4, and React Router (`client/`).
- **Backend**: Node.js (ESM), Express 5, Mongoose 9, MongoDB (`server/`).
- **Tooling**: `oxlint` (linting), `prettier` (formatting), Node.js built-in `node --test` (unit/API tests), GitHub Actions (`.github/workflows/ci.yml`).
- **Visual Reference**: [design-references/code.html](design-references/code.html) (Stitch export). Use as a design system and layout reference; **never copy raw HTML directly into React**.

---

## 3. Folder Architecture

```text
koraput-wushu-website/
├── .github/workflows/       # CI workflows (runs `npm run ci`)
├── client/                  # React + Vite frontend
│   ├── public/              # Static public assets
│   └── src/
│       ├── api/             # Fetch wrapper & endpoint modules (never raw fetch in pages)
│       ├── assets/          # Confirmed local images & SVGs
│       ├── components/
│       │   ├── common/      # Shared UI primitives (Badge, SectionHeader, EmptyState, LoadingState)
│       │   ├── cards/       # Domain cards (NewsCard, EventCard, DojoCard, MemberCard, etc.)
│       │   ├── layout/      # MainLayout, Navbar, MobileDrawer, Footer, ShareButton
│       │   └── media/       # GalleryLightbox (photo + video), MediaGrid
│       ├── context/         # React contexts (e.g., ThemeContext for kdwa-theme)
│       ├── hooks/           # Custom hooks (useRevealOnScroll, useDocumentTitle, etc.)
│       ├── pages/           # Route-level visitor pages
│       ├── styles/          # Tailwind & Stitch design tokens
│       ├── tests/           # Client automated tests
│       └── utils/           # Pure formatting/validation helpers
├── server/                  # Express + Mongoose backend
│   ├── src/
│   │   ├── config/          # Environment & DB connection (`db.js`)
│   │   ├── controllers/     # Request/response handlers (thin layer)
│   │   ├── middleware/      # CORS, rate limiting, error handler, 404 handler
│   │   ├── models/          # Mongoose schemas & indexes
│   │   ├── routes/          # Express route definitions (`health.js`, visitor APIs)
│   │   ├── services/        # Business logic & vendor-independent adapters (storage, email)
│   │   ├── utils/           # Shared server helpers & seed utilities
│   │   └── validators/      # Backend input validation schemas
│   └── tests/               # Server automated tests
├── design-references/       # Stitch HTML export (reference only)
├── docs/                    # Implementation roadmap & architecture notes
└── project-docs/            # Requirements, Data Model, Data Fields, Permissions, SOP
```

---

## 4. Naming Conventions

- **Files & Folders**:
  - React components and pages: `PascalCase.jsx` (e.g., `HomePage.jsx`, `EventCard.jsx`).
  - Hooks: `camelCase.js` starting with `use` (e.g., `useRevealOnScroll.js`).
  - Utilities, API modules, server files: `camelCase.js` (e.g., `newsController.js`, `enquiryValidator.js`).
  - Mongoose models: `PascalCase.js` singular (e.g., `Event.js`, `SubEvent.js`, `GalleryAlbum.js`).
  - Test files: `*.test.js` inside `client/src/tests/` and `server/tests/`.
- **Code & API**:
  - Variables/functions: `camelCase`. Constants: `UPPER_SNAKE_CASE`.
  - REST routes: plural `kebab-case` nouns under `/api/` (e.g., `/api/events`, `/api/gallery/albums`, `/api/enquiries`).
  - CSS theme storage key: `kdwa-theme` (`'light' | 'dark'`).

---

## 5. Component Architecture

- Keep components small, single-purpose, and composable.
- Separate **page containers** (`pages/`) from **presentational/reusable UI** (`components/`).
- Never duplicate card layouts or fetch logic across pages—parameterize shared components and `api/` helpers.
- **Frontend-First Development**: Develop the visitor frontend first without blocking UI implementation on backend availability.
- **Centralized API & Placeholder Separation**: Route all data fetching through `client/src/api/`. Keep temporary placeholder/mock data clearly separated from production content so MongoDB-backed public APIs can be connected cleanly in the backend integration milestone.
- Support explicit **loading**, **empty** (e.g., `"To be confirmed"` / no records yet), and **error** states on every data-driven view.
- Design data structures so content is stored in MongoDB (per SOP 5a) rather than hardcoded permanently in JSX, enabling future CMS integration without a rewrite.
- Each data type must have one service and one source of truth. Home previews and other preview sections must reuse the same async service as the corresponding full page.
- Every service function must be async and every page using it must handle loading, error/retry, and empty states consistently.
- Demo records must remain clearly fictional, live in `client/src/api/demo/`, and be used only when `VITE_DEMO_DATA=true`. Demo achievements are never verified records.
- Partner/sponsor and affiliation logos must remain hidden until explicit approval.

---

## 6. Coding Standards

- ES Modules (`"type": "module"`) across both `client/` and `server/`.
- Shallow nesting with early returns; extract helper functions when a block grows beyond a single responsibility.
- Comments explain **why**, not **what**. Remove dead/unused code before committing.
- Never silently swallow errors; handle them explicitly and return safe, user-friendly messages.
- Keep external providers (storage, email) behind `server/src/services/` adapters (SOP 5e).

---

## 7. Responsive Design Standards

- Mobile-first Tailwind CSS layout tested at `375px` (mobile), `768px` (tablet), and `1280px+` (desktop).
- Primary content container: `max-w-[1360px] mx-auto` with consistent responsive horizontal padding.
- Respect `prefers-reduced-motion: reduce` for all scroll reveals, parallax, and carousel transitions.
- Support both Light (`#F1EEE6` surface, `#123F43` primary, `#C66A4A` secondary) and Dark (`#101F22` surface, `#E3B95B` primary) themes via `class="dark"`.
- Lazy-load gallery/media images and use explicit aspect ratios to avoid layout shift (CLS).
- Check visitor pages at `375px`, `768px`, and `1280px+` in both light and dark themes before merging UI changes.

---

## 8. Accessibility Requirements

- Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) and a single `<h1>` per page.
- Keyboard-navigable menus, dropdowns, mobile drawer, and gallery lightbox (`Escape`, `ArrowLeft`, `ArrowRight`, focus management).
- Visible focus rings (`focus-visible:ring-2`) on all interactive elements.
- Meaningful `alt` text for all images; `aria-hidden="true"` on decorative icons/SVGs; `aria-expanded` / `aria-controls` on toggles/drawers.
- Maintain WCAG AA colour contrast across both light and dark themes.

---

## 9. Security Practices

- **Never commit `.env` or secrets.** Keep all keys, `MONGODB_URI`, and `CLIENT_URI` in environment variables.
- **Backend Input Validation**: Validate and sanitize all incoming request bodies/params on the server (`POST /api/enquiries`, query params). Never trust client validation alone.
- **CORS**: Restrict `cors({ origin: process.env.CLIENT_URI })` to the configured frontend origin.
- **Rate Limiting**: Apply rate limiting to public write endpoints (such as `POST /api/enquiries`).
- **Safe Error Responses**: Never leak stack traces, internal DB errors, or environment details to clients.
- **Public Visibility**: Public `GET` endpoints must filter `{ isVisible: true }` on schemas that define `isVisible`, and omit private fields (such as enquiry records or unverified proof documents).
- **Future Permission Architecture (Deferred)**: Preserve the granular permission model from `Koraput_Wushu_Website_Permissions_v2.docx` and SOP 5c (permission-based checks such as `news.create`, `events.edit`, `gallery.hide`, `enquiries.view`—never role-name checks—with `Association Admin` vs `Platform Admin` separation). **Do not** implement admin authentication, RBAC UI, or CMS endpoints in the visitor milestone.

---

## 10. API & Database Conventions

- Preserve `GET /api/health` (`{ status: 'ok', db: 'connected' | 'disconnected' }`) and `server/src/config/db.js`.
- Derive Mongoose schemas, relationships, and indexes directly from the approved data model (`Koraput_Wushu_Revised_Data_Model.docx` and `Koraput_Wushu_Website_Data_Fields_Anwesha.docx`) rather than assuming every collection has identical fields.
- Apply `isVisible` filtering and indexes only on schemas that actually define those fields (e.g., `slug`, `isVisible`, `publishedAt`, `eventId`, `albumId`).
- Use `.lean()` and field projections on read-only queries; paginate list endpoints where collections can grow.
- Preserve nested relationships from the Revised Data Model:
  - `Event` -> `SubEvent` (`eventId` reference)
  - `GalleryAlbum` -> `GalleryMedia` (`albumId` reference, `mediaType: 'photo' | 'video'`)
- Consistent JSON response envelope: `{ data, meta }` on success (or `{ error: { message } }` on failure).

---

## 11. Testing & Git Practices

- **Single CI Command**: Run `npm run ci` from the repository root before every PR or merge. It runs:
  1. `npm run lint` (`oxlint` on `client` and `server`)
  2. `npm run format:check` (`prettier --check`)
  3. `npm run test` (`server` + `client` tests via `node --test`)
  4. `npm run build` (`vite build`)
- **Git Workflow**:
  - `main` must always remain deployable; never push directly to `main`.
  - Use descriptive feature/fix branches (e.g., `feature/events-subevents`, `fix/contact-validation`).
  - Every change goes through a Pull Request with CI passing and a fresh-session review against these rules.
  - Use one focused commit per fix with a clear message, and require a passing CI check before merging.
- Keep source files at 400 lines or fewer; `npm run ci` must continue to enforce the source-file size check.
- Keep status documentation, the favicon, `.gitignore`, and the curated Material Symbols `icon_names` list current after milestone changes.
