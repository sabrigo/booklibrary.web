# BookLibrary.Web

React + TypeScript web client for browsing and managing a book library.

## Tech Stack

- React 18
- TypeScript
- Vite
- React Router
- TanStack Query
- Vitest
- Playwright

## Getting Started

Install dependencies:

```powershell
npm install
```

Start the local dev server:

```powershell
npm run dev
```

## API Server Configuration

The web app calls the API through the same-origin `/api` path. During local development, Vite proxies those requests to the backend server configured in `vite.config.ts`.

The current backend server is:

```text
https://localhost:44370
```

To use a different backend server, update the `target` value in `vite.config.ts`:

```ts
server: {
  proxy: {
    '/api': {
      target: 'https://localhost:44370',
      changeOrigin: true,
      secure: false,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
},
```

Frontend code should continue to call `/api/...` paths. For example, `/api/books/search` is forwarded by Vite to `https://localhost:44370/books/search`.

Build the app:

```powershell
npm run build
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check and build production assets. |
| `npm run preview` | Preview the production build locally. |
| `npm run typecheck` | Run TypeScript checks without emitting files. |
| `npm run lint` | Run ESLint against `src`. |
| `npm run format:check` | Check Prettier formatting in `src`. |
| `npm run test` | Run Vitest unit tests. |
| `npm run test:e2e` | Run Playwright end-to-end tests. |

## Architecture

Architecture diagrams are available in:

- [`docs/c4_diagram.md`](./docs/c4_diagram.md)
- [`docs/sequence_diagram.md`](./docs/sequence_diagram.md)
