# Phone Shop

A small single-page app for browsing and buying mobile phones. It has two views, a
product list and a product detail page, and talks to the public test API at
`https://itx-frontend-test.onrender.com`.

Built with React 19, TypeScript, Vite and React Router.

## Getting started

Requirements: Node.js 22.22 or later (see `.nvmrc`) and npm.

```bash
npm install
npm start
```

The dev server runs at http://localhost:5173.

| Script             | What it does                                                |
| ------------------ | ----------------------------------------------------------- |
| `npm start`        | Development server with hot reload                          |
| `npm run build`    | Type-checks and builds the production bundle into `dist`    |
| `npm test`         | Unit and integration tests (Vitest, Testing Library, MSW)   |
| `npm run lint`     | ESLint (type-aware, React hooks, jsx-a11y) and Prettier     |
| `npm run preview`  | Serves the production build locally                         |
| `npm run test:e2e` | End-to-end tests on the production build (Playwright + axe) |

The first time, `npm run test:e2e` needs a browser: `npx playwright install chromium`.

The API runs on a free Render instance that sleeps when idle. The first request
after a quiet period can take 30 to 60 seconds; the app says so while it waits.

## What it does

- **Product list.** Every product from the API, up to four per row and fewer on
  smaller screens. Each card shows image, brand, model and price and opens the
  detail page.
- **Search.** Filters on every keystroke against brand and model. It ignores
  case and accents, and every word must match, so `acer jade` finds
  "Acer Liquid Jade 2". The query is kept in the URL (`?q=`), so it survives a
  reload and the "Back to all phones" link returns to the same results.
- **Product detail.** Two columns: image on the left; description and actions
  on the right. The description lists brand, model, price, CPU, RAM, operating
  system, screen resolution and size, battery, cameras, dimensions and weight.
- **Actions.** Storage and colour selectors. When a product has a single option
  it is preselected; when it has several the shopper picks one, and "Add to
  cart" stays disabled until both are chosen.
- **Header.** The title links home, breadcrumbs show where you are, and the cart
  count is on the right in every view.

## Notes on the API

The API was probed before building the client, and its responses don't always
match what a client would expect. The normalisation layer (`src/api/normalize.ts`)
handles the following:

- Prices are strings, and six products have an empty price. These show as
  "Price on request".
- Detail fields arrive either as a string or as a list of strings, sometimes
  empty or `"-"`. Lists are joined, and empty values show as "Not specified".
- Two keys are misspelled (`dimentions`, `secondaryCmera`), and `displaySize`
  and `displayResolution` hold each other's values. The client maps them to
  correctly named fields.
- An unknown product id returns HTTP 500, not 404. When the cached product list
  shows the id doesn't exist, the page says "Phone not found"; otherwise it
  offers a retry.

### Cart count

`POST /api/cart` returns `{ count }`, but the server counts per session cookie.
The API answers with `Access-Control-Allow-Origin: *`, so browsers never send
that cookie and every response from the app is `{ "count": 1 }`. Showing that
value as-is would leave the header stuck at 1.

The app therefore adds each returned `count` to a total kept in `localStorage`,
which is what the header shows. The total is shared between tabs and survives
reloads. Invalid stored values reset to 0.

### Caching

Product data is cached on the client for one hour, as the brief requires
(`src/lib/cache.ts`):

- Stored in `localStorage` with a timestamp. The list and each product detail are
  cached under separate keys.
- After an hour the next read goes back to the API.
- Corrupt or unexpected entries count as a miss and are removed.
- If storage is full, the app drops its own entries and tries once more. If
  storage is unavailable, an in-memory store is used instead.
- Concurrent requests for the same key share a single network call.

Failed requests are never cached. GET requests are retried twice on network
errors and 5xx responses; the cart POST is never retried.

## Design decisions

- **React over Preact.** The brief allows either. Preact would save a few
  kilobytes but needs compatibility shims for the router and the testing
  libraries, which isn't worth it for two views.
- **TypeScript.** The API data is irregular, and typing the raw responses
  separately from the shapes the UI uses keeps that mess in one file.
- **No data-fetching library.** The brief asks for a defined caching policy, so
  the cache is written and tested here rather than configured in a library.
- **CSS Modules with design tokens** (`src/styles/tokens.css`), with no CSS
  framework.
- **Accessibility.** Labelled search field, visible focus rings, a skip link,
  native radio inputs behind the option chips, and live regions for result counts
  and cart updates. Touch targets are at least 44 px. The end-to-end suite runs
  axe against WCAG 2 A and AA on both views.

## Project structure

```
src/
  api/          HTTP client, raw API types, normalisation, products and cart calls
  lib/          cache, storage, formatting and small hooks
  features/     products (search, data hooks) and cart (store, add-to-cart hook)
  components/   presentational building blocks (header, cards, option groups...)
  pages/        product list and product detail pages
  app/          routes and layout
  test/         MSW server and fixtures recorded from the real API
e2e/            Playwright specs
```

## Deployment

`vercel.json` rewrites every path to `index.html`, so links such as
`/product/<id>` work when opened directly. Any static host needs the same SPA
fallback. You can check this locally with `npm run build && npm run preview`.
