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

| Script            | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm start`       | Development server with hot reload                    |
| `npm run build`   | Type-checks and builds the production bundle (`dist`) |
| `npm test`        | Runs the test suite once (Vitest + Testing Library)   |
| `npm run lint`    | ESLint (type-aware, a11y rules) and Prettier check    |
| `npm run preview` | Serves the production build locally                   |

The API is hosted on a free Render instance that sleeps when idle. The first
request after a while can take 30 to 60 seconds; the app tells you when that
happens.

## Notes

Work in progress. Implementation notes and design decisions are added as each
milestone lands.
