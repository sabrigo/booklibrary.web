# AGENTS.web.md — Book Library Web Application

## Mission

Build the React web application for the Crumb-to-Crumb Book Library as a usable, maintainable frontend that consumes only the internal ASP.NET Core Book Library API.

The application must cover the core discovery workflow:

- View books
- Search by book title
- Filter by availability
- Paginate
- Add a book
- Borrow a book
- Return a book
- Delete a book

Prioritise usability, accessibility, testability, and clear component boundaries over visual polish.

## Technology

Use:

- React
- TypeScript
- Vite
- TanStack Query
- React Hook Form
- Zod
- Vitest
- React Testing Library
- MSW
- Playwright
- ESLint
- Prettier

Do not add Redux for this scope.

## Architectural boundary

The web application must call only:

```text
/api/books
```

It must never call the external Breadcrumb Library API directly.

All external API inconsistencies, resilience handling, and DTO mapping belong in the ASP.NET Core API.

## Recommended structure

```text
src/
├── app/
│   ├── App.tsx
│   ├── AppProviders.tsx
│   ├── router.tsx
│   └── queryClient.ts
├── features/
│   └── books/
│       ├── api/
│       │   ├── bookApi.ts
│       │   ├── bookKeys.ts
│       │   └── bookQueries.ts
│       ├── components/
│       │   ├── AddBookDialog.tsx
│       │   ├── AvailabilityFilter.tsx
│       │   ├── BookActions.tsx
│       │   ├── BookRow.tsx
│       │   ├── BookSearch.tsx
│       │   ├── BookTable.tsx
│       │   ├── EmptyBookList.tsx
│       │   ├── ErrorState.tsx
│       │   ├── Pagination.tsx
│       │   └── TableSkeleton.tsx
│       ├── hooks/
│       │   └── useBookSearchParams.ts
│       ├── models/
│       │   └── book.ts
│       ├── pages/
│       │   └── LibraryPage.tsx
│       └── validation/
│           └── bookSchemas.ts
├── shared/
│   ├── api/
│   │   ├── apiClient.ts
│   │   └── problemDetails.ts
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── ConfirmDialog.tsx
│   │   ├── Dialog.tsx
│   │   ├── FormField.tsx
│   │   └── Spinner.tsx
│   └── utilities/
└── main.tsx
```

For a one-hour implementation, reduce files where necessary, but preserve the same responsibilities.

## Component responsibilities

### `LibraryPage`

Owns page orchestration only:

- Reads search parameters
- Runs the books query
- Coordinates dialogs
- Passes data and callbacks to child components

Do not place every UI control and mutation implementation in this component.

### `BookSearch`

- Displays the search input
- Trims user input
- Debounces changes by approximately 300 ms
- Updates the `search` URL parameter
- Resets the page to 1 when search changes
- Has an accessible label

### `AvailabilityFilter`

Values:

- All
- Available
- Borrowed

It must update the URL and reset the page to 1.

### `BookTable`

Handles:

- Loading state
- Error state
- Empty state
- Responsive layout
- Book rows
- Accessible table markup

### `BookRow`

Displays:

- Book title
- Owner
- Availability
- Borrow or return action
- Delete action

It must not call `fetch` directly.

### `BookActions`

Owns action controls and pending-state behaviour.

Rules:

- Disable relevant controls while a mutation is pending
- Prevent duplicate submissions
- Use text labels or accessible names
- Show borrow only when available
- Show return only when borrowed

### `AddBookDialog`

Owns:

- Form state
- Validation
- Submission
- Field-level errors
- Pending state
- Reset after success
- Focus management

### `Pagination`

Displays:

- Current page
- Total pages
- Previous
- Next

Rules:

- Disable previous on page 1
- Disable next on the final page
- Preserve search and availability parameters

## Data model

Create frontend-owned models matching the internal API contract:

```ts
export type BookAvailability = "available" | "borrowed";

export interface Book {
  id: string;
  title: string;
  owner: string;
  availability: BookAvailability;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
```

Do not use `any`.

## API client

Create one shared API client.

Responsibilities:

- Base URL
- JSON headers
- Response parsing
- `ProblemDetails` parsing
- Abort-signal forwarding
- Consistent exceptions

Do not embed fetch calls in presentational components.

Example operations:

```ts
getBooks(criteria, signal)
getBook(id, signal)
addBook(request)
borrowBook(id)
returnBook(id)
deleteBook(id)
```

## Server state

Use TanStack Query.

Suggested query keys:

```ts
export const bookKeys = {
  all: ["books"] as const,
  lists: () => [...bookKeys.all, "list"] as const,
  list: (criteria: BookSearchCriteria) =>
    [...bookKeys.lists(), criteria] as const,
  details: () => [...bookKeys.all, "detail"] as const,
  detail: (id: string) => [...bookKeys.details(), id] as const
};
```

After successful mutations:

- Invalidate book lists
- Optionally update detail cache
- Close dialogs where appropriate
- Show success feedback

Do not duplicate server data into a global store.

## URL state

Store:

- `search`
- `availability`
- `page`
- `pageSize`, only if user-selectable

Example:

```text
/library?search=clean&availability=available&page=2
```

Benefits:

- Shareable searches
- Browser navigation
- Refresh persistence
- Easier debugging

Local-only state:

- Dialog open/closed
- Confirmation target
- Temporary form state

## Forms and validation

Use React Hook Form and Zod.

Add-book rules:

```text
Title:
- Required
- Trimmed
- Maximum 200 characters

Owner:
- Required
- Trimmed
- Maximum 100 characters
```

Display field errors near the relevant input.

Disable submit while pending.

Do not clear the form after a failed submission.

## Interaction behaviour

### Loading

Use a table skeleton or clear loading state. Avoid an empty screen.

### Empty

Differentiate:

- No books exist
- No books match the current search or filter

### Errors

Display a useful message and a retry action for list failures.

For mutation failures:

- Keep the dialog or row state stable
- Show an actionable error
- Do not silently fail

### Delete

Require explicit confirmation.

Confirmation copy should include the book title.

### Borrow and return

Use explicit actions, not a generic toggle.

Use optimistic updates only if rollback is implemented correctly. A simple invalidate-and-refetch approach is acceptable and safer for the assessment.

## Accessibility

Minimum requirements:

- Semantic headings
- Real `<table>` markup on desktop
- Label every form control
- Keyboard-accessible dialogs
- Focus trapped inside modal dialogs
- Return focus to the triggering control
- Visible focus styles
- Accessible names for icon buttons
- Status changes announced with `aria-live`
- Colour must not be the only availability indicator
- Buttons disabled during submission
- Error messages linked to inputs

Do not rely on placeholder text as a label.

## Responsive design

The page must remain usable on narrow screens.

Suggested approach:

- Desktop: table
- Small screens: either horizontal scrolling or card rows
- Add-book action fixed or anchored near the lower-right area only if it does not obscure content
- Pagination must fit without clipping

Do not sacrifice usability to reproduce the sketch exactly.

## Logging and client telemetry

Do not log ordinary user data to the browser console in production.

Capture client-side errors through the configured observability provider when available.

Useful frontend telemetry:

- Page load failure
- Query failure
- Mutation failure
- Error boundary activation
- Web-vitals
- Trace/correlation identifier returned by the API

Do not include book title or owner in telemetry labels.

## Testing

### Unit tests

Use for pure utilities:

- URL parameter parsing
- Search criteria normalisation
- API error parsing
- Validation schemas
- Pagination calculations

### Component tests

Use Vitest, React Testing Library, and MSW.

Test:

- Loading state
- Books render correctly
- Empty library state
- No-search-results state
- Error state and retry
- Search updates the query
- Availability filter updates the query
- Page change preserves filters
- Add form validation
- Add success
- Add API error
- Borrow action
- Return action
- Delete confirmation
- Delete success
- Controls disabled during mutation
- Accessible names and labels

Test behaviour visible to the user. Do not assert internal hook state.

### End-to-end tests

Use Playwright for a small number of high-value flows:

1. Load the library and search
2. Filter by availability
3. Add a book
4. Borrow and return a book
5. Delete a book

Run E2E tests against:

- The real frontend
- The real ASP.NET Core API
- A deterministic stub or disposable backend dependency

Do not depend on the public external API in CI.

## Error boundary

Add an application-level error boundary for unexpected render errors.

It must display:

- A safe message
- A reload action
- A trace or incident reference when available

Expected API failures should be handled in query and mutation states, not by the global error boundary.

## Performance

For this scope:

- Use query caching
- Debounce search
- Avoid unnecessary global rerenders
- Keep components focused
- Lazy-load large future routes
- Do not add premature memoisation
- Do not add virtualisation unless book volume justifies it

Use browser caching only through normal HTTP semantics controlled by the API.

## Security

- Do not store secrets in frontend environment variables
- Treat all `VITE_*` values as public
- Do not render raw HTML from API responses
- Do not trust client-side validation as security
- Use same-origin API calls where possible
- Avoid exposing external API details
- Do not store authentication tokens in local storage when future SSO is introduced unless the chosen architecture explicitly requires it

## Styling

Use a small, consistent component style.

Priorities:

1. Readability
2. Accessibility
3. Clear action hierarchy
4. Responsive behaviour
5. Visual polish

Avoid spending assessment time building a design system.

Use consistent:

- Spacing
- Button sizes
- Input sizes
- Status badges
- Error presentation
- Loading presentation

## Code quality

All code must:

- Use strict TypeScript
- Avoid `any`
- Avoid non-null assertions unless justified
- Use named types for API contracts
- Keep components reasonably small
- Keep effects minimal
- Avoid data fetching inside `useEffect`
- Avoid duplicated query-key strings
- Avoid mutation logic in presentational components
- Avoid console logging in committed production code
- Pass lint, type-check, test, and build

## CI requirements

The web pipeline must run:

```bash
npm ci
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```

Where practical, also run:

```bash
npm run test:e2e
```

The pipeline must publish:

- Unit/component test results
- Coverage
- Production build artefact
- E2E report when E2E runs

Recommended gates:

- All tests pass
- Type-check passes
- Lint passes
- Build succeeds
- Overall coverage target: 70%
- Changed-code coverage target: 80%

## Delivery sequence

Implement in vertical slices:

1. App shell and API client
2. Book model and list query
3. Table with loading, error, and empty states
4. Search and availability filter
5. Pagination
6. Add-book dialog
7. Borrow and return
8. Delete confirmation
9. Accessibility pass
10. Component tests
11. Playwright smoke flow
12. CI workflow
13. README update

Each slice must remain runnable.

## Definition of done

A feature is done when:

- It works from the user interface
- Loading, empty, success, and failure states are handled
- Keyboard navigation works
- Accessible names are present
- Component tests cover critical behaviour
- API calls go through the shared client
- Query cache remains correct
- URL state is preserved where applicable
- CI passes
- Documentation is updated

## Future extension points

Document, but do not prematurely implement:

- Company SSO
- Current-user ownership
- Borrower identity
- Loan history
- Reservations
- Notifications
- Due dates
- Book details page
- ISBN lookup
- Multiple physical copies
- Admin capabilities
- Feature flags
- Analytics
- Internationalisation
