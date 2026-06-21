# C4 Diagram

This document shows the standard C4 view of the BookLibrary.Web project.

## Context

The context view shows the web application, its primary user, and the external API it depends on.

```mermaid
flowchart LR
  user["Person<br/>Library user"]
  web["Software System<br/>BookLibrary.Web<br/>Browser-based library management client"]
  api["External Software System<br/>Book Library API<br/>Provides book search and book management endpoints"]

  user -->|"Browses, searches, adds, borrows, returns, and deletes books"| web
  web -->|"HTTP JSON requests under /api"| api
```

## Container

The container view separates the browser runtime, the React SPA, client-side libraries, and the external API.

```mermaid
flowchart TB
  user["Person<br/>Library user"]

  subgraph browser["Container<br/>Web browser"]
    spa["Container<br/>BookLibrary.Web SPA<br/>React + TypeScript + Vite"]
    router["Container<br/>React Router<br/>Client-side routing for /library"]
    queryClient["Container<br/>TanStack Query<br/>Client-side server-state cache"]
  end

  api["External Container<br/>Book Library API<br/>JSON HTTP API"]

  user -->|"Uses web UI"| spa
  spa -->|"Navigates and redirects"| router
  spa -->|"Queries and mutates book data"| queryClient
  queryClient -->|"HTTP requests through shared API client"| api
```

## Component

The component view shows the main runtime pieces inside the React SPA.

```mermaid
flowchart TB
  api["External System<br/>Book Library API"]

  subgraph spa["Container<br/>BookLibrary.Web SPA"]
    direction TB

    appProviders["Component<br/>AppProviders<br/>Installs BrowserRouter and QueryClientProvider"]
    appRoutes["Component<br/>App<br/>Defines routes and app-level error boundary"]

    subgraph booksFeature["Component Boundary<br/>Books feature"]
      direction TB
      libraryPage["Component<br/>LibraryPage<br/>Coordinates library screen state and user actions"]
      bookControls["Component Group<br/>BookSearch, AvailabilityFilter, Pagination"]
      bookList["Component Group<br/>BookTable, BookRow, BookActions, EmptyBookList, ErrorState, TableSkeleton"]
      bookDialogs["Component Group<br/>AddBookDialog, ConfirmDialog"]
      bookQueries["Component<br/>bookQueries<br/>TanStack Query hooks for search and mutations"]
      bookApi["Component<br/>bookApi<br/>Builds book API requests and maps responses"]
      bookModels["Component<br/>book models and validation<br/>Book types, DTO mapping, and schemas"]
    end

    subgraph shared["Component Boundary<br/>Shared"]
      direction TB
      apiClient["Component<br/>apiClient<br/>Fetch wrapper for /api requests and JSON parsing"]
      problemDetails["Component<br/>problemDetails<br/>Normalizes API error responses"]
      sharedUi["Component Group<br/>Button, Dialog, FormField, Spinner, ErrorBoundary"]
    end
  end

  appProviders --> appRoutes
  appRoutes -->|"Route /library"| libraryPage
  appRoutes --> sharedUi

  libraryPage --> bookControls
  libraryPage --> bookList
  libraryPage --> bookDialogs
  libraryPage --> bookQueries

  bookDialogs --> bookQueries
  bookQueries --> bookApi
  bookApi --> bookModels
  bookApi --> apiClient
  apiClient --> problemDetails
  apiClient -->|"HTTP JSON"| api
  libraryPage --> sharedUi
  bookDialogs --> sharedUi
```

## Code

The code view maps the main source folders and files to their responsibilities.

```mermaid
flowchart TB
  main["src/main.tsx<br/>Creates React root and mounts providers"]
  providers["src/app/AppProviders.tsx<br/>BrowserRouter + QueryClientProvider"]
  app["src/app/App.tsx<br/>Route table and ErrorBoundary"]
  queryClient["src/app/queryClient.ts<br/>TanStack Query defaults"]

  libraryPage["src/features/books/pages/LibraryPage.tsx<br/>Library page composition"]
  components["src/features/books/components/*<br/>Book UI controls, table, dialogs, states"]
  queries["src/features/books/api/bookQueries.ts<br/>Search and mutation hooks"]
  api["src/features/books/api/bookApi.ts<br/>Book API request functions"]
  models["src/features/books/models/book.ts<br/>Book domain types and DTO mapping"]
  validation["src/features/books/validation/bookSchemas.ts<br/>Book form validation"]

  sharedApi["src/shared/api/apiClient.ts<br/>Fetch wrapper"]
  problemDetails["src/shared/api/problemDetails.ts<br/>API error parsing"]
  sharedComponents["src/shared/components/*<br/>Reusable UI primitives"]
  styles["src/styles/global.css<br/>Global styling"]

  main --> providers
  main --> app
  main --> styles
  providers --> queryClient
  app --> libraryPage
  app --> sharedComponents

  libraryPage --> components
  libraryPage --> queries
  libraryPage --> sharedComponents
  components --> validation
  queries --> api
  api --> models
  api --> sharedApi
  sharedApi --> problemDetails
```
