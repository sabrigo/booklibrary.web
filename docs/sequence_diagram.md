# Sequence Diagram

This sequence diagram shows the initial search criteria read and the update flow when a user changes search, availability, or page state.

```mermaid
sequenceDiagram
  actor User
  participant Controls as BookSearch / AvailabilityFilter / Pagination
  participant Page as LibraryPage
  participant Hook as useBookSearchParams
  participant Router as React Router URL state
  participant Query as useBooksQuery
  participant Api as bookApi.searchBooks
  participant Server as Book Library API

  Note over Page,Hook: Initial render
  Page->>Hook: useBookSearchParams()
  Hook->>Router: useSearchParams()
  Router-->>Hook: URLSearchParams
  Hook->>Hook: parse search, availability, page
  Hook-->>Page: criteria + setSearch + setAvailability + setPage
  Page->>Query: useBooksQuery(criteria)
  Query->>Api: searchBooks(criteria, signal)
  Api->>Api: Build /books/search query string
  Api->>Server: GET /books/search
  Server-->>Api: PagedBooksResponseDto
  Api-->>Query: PagedResult<Book>
  Query-->>Page: data / loading / error state
  Page-->>Controls: Render current values and table state

  Note over User,Router: User changes search text, availability, or page
  User->>Controls: Update control
  Controls->>Hook: setSearch(value) / setAvailability(value) / setPage(page)
  Hook->>Router: setSearchParams(updater, { replace: true })
  Hook->>Hook: Clone existing URLSearchParams
  alt Search text changed
    Hook->>Hook: Set or delete search, then set page=1
  else Availability changed
    Hook->>Hook: Set or delete availability, then set page=1
  else Page changed
    Hook->>Hook: Set page to requested value
  end
  Hook-->>Router: Updated query string
  Router-->>Page: Re-render after location update
  Page->>Hook: useBookSearchParams()
  Hook-->>Page: New criteria
  Page->>Query: useBooksQuery(new criteria)
  Query->>Api: searchBooks(new criteria, signal)
  Api->>Server: GET /books/search with new query params
  Server-->>Api: PagedBooksResponseDto
  Api-->>Query: PagedResult<Book>
  Query-->>Page: Updated result state
```

## URL Parameter Rules

| Parameter | Source | Rule |
| --- | --- | --- |
| `search` | `setSearch` | Stored when non-empty, removed when empty. Changing it resets `page` to `1`. |
| `availability` | `setAvailability` | Stored only for `available` or `borrowed`; `all` removes the parameter. Changing it resets `page` to `1`. |
| `page` | URL or `setPage` | Parsed as a positive integer; invalid or missing values become `1`. |
| `pageSize` | Hook constant | Always `25` in `BookSearchCriteria`; it is not stored in the URL by this hook. |
