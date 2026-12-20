# Leegality — Frontend Engineer Assessment

A responsive e-commerce product catalogue featuring a product listing page and a product detail page, built using React, TypeScript and Tailwind CSS.

The application follows the supplied assessment design references and focuses on reusable components, maintainable architecture, efficient state management, accessibility, responsive design and a seamless user experience.

## Live Demo and Repository

- **Live Demo: https://amazon-clone-assessment.vercel.app/
- **GitHub Repository: https://github.com/Krayush-31/AmazonCloneAssessment

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+ (Node.js 22 LTS recommended)
- npm
- Git
- Internet access to the public DummyJSON API and its image CDN

### Run Locally

Clone the repository:

```bash
git clone YOUR_GITHUB_URL
```

Navigate to the project directory:

```bash
cd leegality-product-listing
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:5173 or the URL displayed by Vite.

The public DummyJSON API is used by default. No API key or backend setup is required.

Optionally, copy `.env.example` to `.env` and configure the API base URL:

```env
VITE_API_BASE_URL=https://dummyjson.com
```

### Build and Validate

```bash
# TypeScript validation and production build
npm run build

# Preview the production build
npm run preview

# Run ESLint
npm run lint

# Run automated tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Features

### Product Listing

- Responsive product grid with adaptive column layouts.
- Product cards displaying images, titles, prices and ratings.
- Eight products per page with numbered pagination and previous/next controls.
- Dynamic category selection with category search.
- Multi-select brand filtering derived from fetched products.
- Minimum and maximum price filtering with validation.
- Explicit Apply button for price filters.
- Minimum rating filtering.
- Debounced product title search.
- Combined category, brand, price, rating and search filters.
- Removable active filter chips.
- Clear filters functionality.
- Automatic pagination reset when filters change.

### Product Details

- Dynamic product detail routing.
- Product images and gallery.
- Product title, price, rating and description.
- Brand and category information.
- API-provided customer reviews.
- Error handling for invalid or unavailable products.
- Back navigation with preserved listing filters, search and pagination.

### User Experience

- Responsive layouts for desktop, tablet and mobile devices.
- Sticky navigation header.
- Collapsible filter sidebar.
- Custom loading indicators.
- Error states with retry functionality.
- Empty result states.
- Missing image fallbacks.
- Accessible controls and labeled inputs.
- Keyboard-accessible interactions and focus indicators.

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Component-based UI and React hooks |
| TypeScript | Type-safe components, data models and utilities |
| Vite | Development server and production bundling |
| React Router DOM | Client-side routing and URL-based state management |
| Tailwind CSS 4 | Responsive styling and reusable UI utilities |
| Native Fetch API | REST API integration |
| AbortController | Cancellation of obsolete API requests |
| Lucide React | Interface icons |
| Vitest | Unit and integration testing |
| React Testing Library | Component and user interaction testing |
| ESLint | Code quality and static analysis |
| Prettier | Consistent code formatting |
| DummyJSON | Product catalogue REST API |

## Application Routes

| Route | Purpose |
|---|---|
| `/` | Product listing with optional filter parameters |
| `/product/:id` | Individual product details |

Filter and pagination state are maintained through URL search parameters.

Example shareable filter URL:

```text
/?category=smartphones&brand=Apple&brand=Samsung&min=100&max=1000&page=2
```

This allows users to retain their selected filters during navigation and share filtered catalogue views.

## API Integration

The application integrates with the public DummyJSON Products API.

**Base URL:** https://dummyjson.com

| Method / Endpoint | Purpose |
|---|---|
| GET `/products?limit=0` | Retrieve the complete product catalogue |
| GET `/products/categories` | Retrieve available categories |
| GET `/products/category/{category}?limit=0` | Retrieve category-specific products |
| GET `/products/{id}` | Retrieve individual product details |

**Official API Documentation:** https://dummyjson.com/docs/products

API requests are centralized within the service layer to maintain separation between data retrieval and presentation logic.

## Project Structure

```text
leegality-product-listing/
├── public/
├── src/
│   ├── components/
│   │   ├── ActiveFilters.tsx
│   │   ├── Filters.tsx
│   │   ├── Header.tsx
│   │   ├── Pagination.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── ProductImage.tsx
│   │   ├── Rating.tsx
│   │   └── ...
│   ├── constants/
│   ├── hooks/
│   │   ├── useAsync.ts
│   │   ├── useDebounce.ts
│   │   ├── useProductFilters.ts
│   │   └── useProducts.ts
│   ├── pages/
│   │   ├── ProductDetail.tsx
│   │   └── ProductListing.tsx
│   ├── services/
│   │   └── productService.ts
│   ├── types/
│   ├── utils/
│   ├── styles/
│   ├── test/
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vercel.json
├── vite.config.ts
└── README.md
```

The project follows a modular folder structure, separating UI components, business logic, API services, configuration, styling and tests.

## Architectural Decisions

### 1. Component-Driven Architecture

The application is divided into reusable and independent UI components, including the header, filters, product cards, product grid, pagination and active filter indicators.

Components receive typed props and focus primarily on presentation and user interactions.

This approach improves:

- Component reusability.
- Maintainability.
- Readability.
- Independent component testing.
- Separation of responsibilities.

### 2. Separation of Concerns

The application separates responsibilities across different architectural layers.

| Layer | Responsibility |
|---|---|
| Components | Presentation and user interactions |
| Pages | Component composition and application flow |
| Hooks | Reusable state and asynchronous logic |
| Services | API requests and response handling |
| Utilities | Filtering, pagination, formatting and validation |
| Constants | Reusable configuration values |
| Types | TypeScript data models and contracts |
| Styles | Reusable styling definitions |
| Tests | Application behavior and functionality validation |

This structure reduces coupling between UI components and business logic.

### 3. Centralized API Service Layer

All API requests are managed through `productService.ts`.

The service layer handles:

- API endpoint construction.
- Configurable API base URL.
- HTTP response validation.
- Error handling.
- Generic TypeScript response typing.
- AbortSignal support.

A reusable generic request function avoids duplicate fetch logic and provides consistent compile-time typing across different API endpoints.

### 4. Reusable Custom Hooks

Custom hooks encapsulate reusable application logic and reduce duplication across components.

| Hook | Responsibility |
|---|---|
| `useAsync` | Manages asynchronous data, loading, errors and retry |
| `useProducts` | Retrieves products based on the selected category |
| `useCategories` | Retrieves available product categories |
| `useProduct` | Retrieves individual product details |
| `useProductFilters` | Manages URL-based filter and pagination state |
| `useDebounce` | Delays search processing until the user pauses typing |

The reusable `useAsync` hook provides a consistent approach to asynchronous operations without introducing an external data-fetching library.

### 5. API Request Cancellation

AbortController is used to cancel obsolete API requests when dependencies change or components unmount.

This helps:

- Prevent outdated responses from updating application state.
- Reduce race conditions during rapid category changes.
- Clean up pending requests during navigation.
- Improve asynchronous request management.

Effect cleanup ensures that obsolete requests are cancelled appropriately.

### 6. URL-Based State Management

React Router search parameters are used as the primary source of truth for applied filters and pagination.

Local React state is used for temporary UI interactions, such as sidebar visibility and unapplied price inputs.

URL-based state management provides:

- Filter persistence during navigation.
- Restoration of filters when returning from product details.
- Shareable filtered URLs.
- Predictable navigation behavior.
- Reduced dependency on external global state management libraries.

Redux or Zustand was not introduced because the application's state requirements can be handled effectively using React hooks and URL search parameters.

This avoids unnecessary architectural complexity while keeping the application extensible.

### 7. Filtering and Pagination Strategy

Filtering and pagination follow a defined order of operations:

1. Fetch products for the selected category.
2. Extract available brands from the fetched dataset.
3. Apply product title search.
4. Apply selected brand filters.
5. Apply minimum and maximum price filters.
6. Apply minimum rating filtering.
7. Paginate the filtered results.
8. Render the resulting product grid.

Filtering is performed before pagination to ensure that matching products are not excluded simply because they belong to another page.

Client-side filtering and pagination are appropriate for the relatively small DummyJSON product dataset.

### 8. Debounced Search

A reusable `useDebounce` hook is used to delay search processing until the user pauses typing.

This reduces unnecessary filtering calculations during rapid keyboard input and improves the search experience.

The debounce duration is maintained as a reusable configuration constant rather than being hard-coded within the component.

### 9. Performance Optimization

The application uses React optimization techniques where appropriate, including:

- `useMemo` for memoizing derived values and calculations.
- `useCallback` for maintaining stable function references.
- Debounced search to reduce repeated filtering operations.
- Request cancellation to prevent obsolete asynchronous updates.
- Pagination to limit the number of product cards rendered at a time.

Optimizations are applied selectively to avoid unnecessary complexity.

### 10. Type Safety

TypeScript is used throughout the application to define:

- Product and category models.
- API response types.
- Component properties.
- Filter state.
- Custom hook contracts.
- Utility function parameters and return values.

Generics and utility types such as `Partial<T>` improve reusability while maintaining compile-time type safety.

### 11. Centralized Configuration and Styling

Reusable constants, catalogue labels and shared styling definitions are separated from component logic where appropriate.

This improves consistency and makes future changes easier without requiring modifications across multiple components.

Tailwind CSS is used to implement responsive layouts, adaptive product grids and reusable UI styling.

### 12. Testable Business Logic

Filtering, pagination, price validation, brand extraction, formatting and URL serialization are implemented through reusable utility functions.

Keeping these operations independent of presentation components makes them easier to understand, maintain and test.

## Assumptions Made

- DummyJSON is the primary source of product information.
- The product dataset is sufficiently small to support client-side filtering and pagination.
- Only one category can be selected at a time, matching the category API endpoint.
- Multiple selected brands use OR logic.
- Category, brand, price, rating and search conditions are combined using AND logic.
- Brand options are derived from the complete currently fetched product dataset rather than the current paginated results.
- Eight products are displayed per page to match the supplied desktop design reference.
- Product prices are displayed in USD.
- Minimum and maximum price bounds are inclusive.
- Empty price bounds are treated as unrestricted.
- Invalid, negative or reversed price bounds display validation feedback.
- Price filters are applied explicitly through the Apply button.
- Category, brand and rating filters are applied immediately.
- Product search is debounced and performed against product titles.
- The minimum rating filter includes products with ratings greater than or equal to the selected rating.
- Filter changes reset pagination to the first page.
- Only active filters are displayed as removable filter chips.
- Products, prices, images and reviews are provided by DummyJSON rather than the illustrative data in the assessment reference.
- Shopping cart, user authentication, checkout and payment functionality are outside the scope of this assessment.
- Shopping cart and profile icons are presentational elements.

## Testing Strategy

The application uses Vitest and React Testing Library to validate business logic, component behavior and user interactions.

API responses are mocked to provide deterministic and independent test execution.

The testing strategy covers:

### Component Testing

- Product card rendering.
- Filter interactions.
- Brand multi-selection.
- Price filter validation and application.
- Rating filtering.
- Active filter indicators.
- Pagination controls.
- Loading and error states.
- Empty product results.

### Custom Hook Testing

- Asynchronous data retrieval.
- Loading and error state management.
- Retry functionality.
- API request cancellation.
- Filter state updates.
- Debounced search behavior.

### Utility Testing

- Product filtering.
- Pagination calculations.
- Brand extraction.
- Price validation.
- URL parameter parsing and serialization.

### Integration Testing

- Product listing and detail navigation.
- Category-specific API requests.
- Combined filter behavior.
- Pagination reset after filter changes.
- Preservation of filters during back navigation.
- API failure and retry scenarios.

Run the test suite using:

```bash
npm test
```

## Deployment

The application is deployed as a single-page application.

The production build is generated using:

```bash
npm run build
```

**Build output directory:** `dist`

SPA routing configuration is included to support direct navigation and browser refreshes on product detail routes.

The live application and source code are available through the links provided at the beginning of this README.

## Improvements If Given More Time

### 1. Server-Side Filtering and Pagination

For production-sized product catalogues, move filtering, searching and pagination to the backend to reduce network payloads and client-side processing.

### 2. API Caching and Background Revalidation

Introduce a data-fetching library such as TanStack Query to support:

- Response caching.
- Request deduplication.
- Background revalidation.
- Configurable stale times.
- Improved data synchronization.

### 3. Runtime API Response Validation

Introduce a schema validation library such as Zod to validate external API responses at runtime.

This would complement TypeScript's compile-time type safety and improve resilience against unexpected API response structures.

### 4. Enhanced Error Handling

Introduce configurable request timeouts, more granular error messages and appropriate automatic retry strategies for transient network failures.

### 5. End-to-End Testing

Expand automated testing using Playwright or Cypress to validate complete user journeys across different browsers and screen sizes.

### 6. Continuous Integration

Configure GitHub Actions to automatically execute:

- ESLint validation.
- TypeScript checks.
- Automated tests.
- Production builds.

### 7. Accessibility Improvements

Perform detailed accessibility audits using automated tools and screen readers to further improve WCAG compliance.

### 8. Additional Performance Improvements

- Further optimize product image loading.
- Introduce route-based code splitting where beneficial.
- Add catalogue virtualization if required for larger datasets.
- Preserve scroll position when returning from product details.
- Perform Lighthouse performance and accessibility audits.

### 9. Additional Catalogue Features

If the application scope is extended, introduce:

- Product sorting.
- Wishlist functionality.
- Shopping cart management.
- Authentication.
- Enhanced image gallery controls.
- Review pagination.

## Author

**Ayush Kumar**

Frontend Developer

Developed as part of the Leegality Frontend Engineer Assessment.
