# Koraput Wushu visitor website

This folder contains the React 19 and Vite 8 visitor-facing website for the Koraput District Wushu Association. It uses React Router for visitor pages and Tailwind CSS 4 through the Vite plugin.

## Setup

Install dependencies from the repository root:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev:client
```

Vite prints the local URL, normally `http://localhost:5173`. The backend is not required to render the current placeholder-backed visitor pages. API requests use the Vite `/api` proxy when the server is running; start it in another terminal with `npm run dev:server`.

## Demo records

Fictional demo records are disabled by default. To enable them locally, create `client/.env.local` with:

```dotenv
VITE_DEMO_DATA=true
```

Restart Vite after changing environment variables. Remove the setting or set it to `false` to return to neutral empty states. Do not use demo records as verified association content.

## Client commands

Run these from the repository root:

| Command               | Purpose                                  |
| --------------------- | ---------------------------------------- |
| `npm run dev:client`  | Start the Vite development server        |
| `npm run build`       | Build the client for production          |
| `npm run lint:client` | Lint client source with Oxlint           |
| `npm run test:client` | Run client tests with Node's test runner |

The repository-wide `npm run ci` command also checks formatting, source-file size, server tests, and the production build.
