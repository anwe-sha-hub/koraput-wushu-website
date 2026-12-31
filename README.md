# Koraput District Wushu Association Website

Public-facing MERN website for the **Koraput District Wushu Association (KDWA)**, Odisha, India.

> **Current Status**: The visitor-facing React application, routing, reusable page components, and placeholder/demo presentation are implemented. Visitor MongoDB models and public content APIs remain future work; see [docs/ROADMAP.md](docs/ROADMAP.md).
> **Rules & Standards**: See [AGENTS.md](AGENTS.md) and [docs/ROADMAP.md](docs/ROADMAP.md).

### Scope & Delivery Notes

- **Visitor-First Delivery**: The visitor frontend is developed first using reusable components and a centralized `client/src/api/` layer, without blocking on backend availability. Temporary placeholder data is kept separate until MongoDB-backed public APIs are connected.
- **Reconciled Scope**: `Announcements` is a category inside `News` (not a separate page); `Testimonials` is excluded; `Share Website` is a visitor feature separate from platform metadata settings; `Partners` remains configurable and hidden until approved; `About Wushu (Taolu and Sanda)` uses English terminology only; no association content is invented.
- **Frontend Setup**: Tailwind CSS 4 and React Router are installed and configured in `client/`.
- **Deferred Scope**: Admin Dashboard, authentication, RBAC, and CMS are not part of the visitor milestones, while the granular permission architecture is preserved in [AGENTS.md](AGENTS.md).

---

## Tech Stack

- **Frontend (`client/`)**: React 19, Vite 8, Tailwind CSS 4, React Router
- **Backend (`server/`)**: Node.js (ESM), Express 5, Mongoose 9, MongoDB
- **Quality & CI**: `oxlint`, `prettier`, Node.js built-in test runner (`node --test`), GitHub Actions

---

## Project Structure

```text
koraput-wushu-website/
├── .github/workflows/ci.yml   # GitHub Actions CI running `npm run ci`
├── client/                    # React + Vite frontend application
│   ├── public/                # Static public files
│   └── src/                   # Frontend source, components, pages, hooks, tests
├── server/                    # Express + Mongoose backend API
│   ├── src/config/            # Database connection and environment configuration
│   ├── src/routes/            # Express route handlers (includes `/api/health`)
│   └── tests/                 # Backend unit and API tests
├── design-references/         # Visual reference exports (e.g., Stitch `code.html`)
├── docs/                      # Implementation roadmap and planning docs
├── project-docs/              # Requirements, data model, permissions, and SOP
├── AGENTS.md                  # Persistent engineering and AI agent rules
└── package.json               # Root workspace scripts (`npm run ci`, `lint`, `test`)
```

---

## Prerequisites

- **Node.js** `>= 22` (tested on `v24.0.1`)
- **npm** `>= 10`
- **MongoDB** (Atlas URI or local MongoDB instance)

---

## Setup Instructions

1. **Install dependencies** (root, client, and server):

   ```bash
   npm install
   npm --prefix client install
   npm --prefix server install
   ```

2. **Configure environment variables**:
   - Copy `server/.env.example` to `server/.env` and fill in `MONGODB_URI`, `PORT`, and `CLIENT_URI`.
   - Optionally copy `client/.env.example` to `client/.env`.
   - Never commit `.env` files or secrets.

3. **Run in development**:

   ```bash
   # Terminal 1 — Backend API (runs from server/ so .env is loaded)
   npm run dev:server

   # Terminal 2 — Frontend Vite dev server
   npm run dev:client
   ```

4. **Verify Health API**:
   - Visit `http://localhost:4000/api/health` → expected `{"status":"ok","db":"connected"}`.

---

## Available Scripts (Run from Root)

| Command                | Purpose                                               |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev:client`   | Start Vite dev server (`client/`)                     |
| `npm run dev:server`   | Start Express API with nodemon (`server/`)            |
| `npm run lint`         | Run `oxlint` on both `client` and `server`            |
| `npm run format`       | Format files with `prettier`                          |
| `npm run format:check` | Verify formatting without modifying files             |
| `npm test`             | Run `server` and `client` automated tests             |
| `npm run build`        | Build `client/` production bundle                     |
| `npm run ci`           | Run lint, format, source-size check, tests, and build |

---

## Demo Data

The `client/src/api/demo/` module holds clearly fictional demo records for news,
events (and sub-events), achievements, recognitions, dojos, gallery, FAQs, and
members. The sample names, places, contacts, events, results, and recognition
records are fictional and are not claims about the association. When demo mode is
enabled, the site footer shows a single `Demo preview · sample content` indicator;
individual titles do not carry repetitive demo prefixes. Real association data is
never modified. Demo achievement samples are excluded from verified achievement
lists and medal totals.

Demo records are returned only when `import.meta.env.VITE_DEMO_DATA` is set to
`'true'`. Default mode is off.

1. Copy `client/.env.example` to `client/.env`.
2. Set `VITE_DEMO_DATA=true` in `client/.env` to enable demo records.
3. Restart the Vite dev server so the env variable is picked up.

Never commit `.env`. Keep `VITE_DEMO_DATA=false` (or unset) outside of local
demo reviews so visitors never see fictional records.
