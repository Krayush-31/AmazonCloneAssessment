# Leegality — Frontend Engineer Assessment

A responsive product catalogue with a product listing and product detail screen. The interface follows the supplied assessment references: a navy search header, light grey filter sidebar, white product cards, blue pagination and a two-column detail view.

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+ (Node.js 22 LTS recommended)
- npm
- Internet access to the public DummyJSON API and its image CDN

### Run locally

Extract the ZIP, open the extracted `leegality-product-listing` folder in VS Code, then run:

```bash
npm ci
npm run dev
```

Open **http://localhost:5173** (or the URL printed by Vite).

The public API is the default; no API key or backend is required. Optionally copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if you want to change the API origin.

### Build and validate

```bash
npm run build      # TypeScript check + optimized Vite build
npm run preview    # Serve the production build locally
npm run lint       # ESLint
npm test           # Vitest + React Testing Library
npm run test:watch
```

## Features

- Responsive listing grid (four columns on wide desktop, fewer on smaller screens)
- Eight products per page with previous/next and numbered controls
- Dynamic category selection and category search
- Immediate minimum/maximum price inputs with validation
- Multi-select brand filter derived from fetched products
- Search across product names, descriptions, brands and categories
- Combined category, price, brand and search filters
- Pagination reset whenever a filter changes
- Loading skeletons, error/retry states, missing image fallbacks and empty results
- Product detail route with image gallery, price, rating, description, brand, category and API-provided reviews
- Back navigation restores the filters, search and page from the listing URL
- Responsive filters that can be toggled using the header menu
- Accessible controls, labeled inputs, keyboard focus indicators and reduced-motion support

## Tech stack

| Technology                     | Role                                                 |
| ------------------------------ | ---------------------------------------------------- |
| React 19                       | Functional components and hooks                      |
| TypeScript                     | Typed data models, component props and utilities     |
| Vite                           | Modern dev server and production bundling            |
| React Router DOM               | SPA routing and URL-based filter state               |
| Native Fetch API               | Requests and AbortController cancellation            |
| Tailwind CSS                   | Utility-first responsive layouts with Tailwind CSS 4 |
| Lucide React                   | Interface icons                                      |
| Vitest + React Testing Library | Behavior and utility tests                           |
| ESLint + Prettier              | Code quality and consistent formatting               |

## Routes

| Route          | Purpose                                         |
| -------------- | ----------------------------------------------- |
| `/`            | Product listing with optional filter parameters |
| `/product/:id` | Individual product details                      |

Example sharable filter URL:

```text
/?category=smartphones&brand=Apple&brand=Samsung&min=100&max=1000&page=2
```

## API endpoints

Base URL: `https://dummyjson.com`

| Method / path                               | Purpose                                  |
| ------------------------------------------- | ---------------------------------------- |
| GET `/products?limit=0`                     | Load full product catalogue              |
| GET `/products/categories`                  | Load dynamic category names and slugs    |
| GET `/products/category/{category}?limit=0` | Load products from the selected category |
| GET `/products/{id}`                        | Fetch detail data directly by product ID |

Official API documentation: https://dummyjson.com/docs/products

## Project structure

```text
leegality-product-listing/
├── public/
│   └── _redirects
├── src/
│   ├── components/
│   │   ├── Filters.tsx
│   │   ├── Header.tsx
│   │   ├── Pagination.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── ProductImage.tsx
│   │   ├── Rating.tsx
│   │   └── Status.tsx
│   ├── hooks/
│   │   ├── useAsync.ts
│   │   ├── useProductFilters.ts
│   │   └── useProducts.ts
│   ├── pages/
│   │   ├── ProductDetail.tsx
│   │   └── ProductListing.tsx
│   ├── services/
│   │   └── productService.ts
│   ├── types/
│   │   └── product.ts
│   ├── utils/
│   │   ├── products.ts
│   │   └── products.test.ts
│   ├── test/
│   │   ├── fixtures.ts
│   │   └── setup.ts
│   ├── App.tsx
│   ├── App.test.tsx
│   ├── main.tsx
│   ├── styles/
│   │   └── ui.ts
│   └── styles.css
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vercel.json
└── vite.config.ts
```

## Architectural decisions

1. **Component-driven design.** UI components receive typed props and remain independent of data fetching. The two pages compose these components and coordinate interactions.
2. **Service layer.** Fetch calls and endpoint definitions live in `productService.ts`. HTTP errors become useful messages. Components never build API URLs themselves.
3. **Composable hooks.** `useAsync` owns loading, data, errors and retry. `useProducts`, `useCategories` and `useProduct` supply endpoint-specific loaders. AbortController cancels stale requests on category changes or unmount.
4. **Single source of truth for filtering.** `useProductFilters` reads and writes React Router search parameters. The detail link carries the listing search string in router location state. The Back action restores it, including page number; direct detail links return to the unfiltered listing.
5. **Correct order of operations.** Fetch all products for the selected category, compute available unique brands, apply search and price/brand predicates to the full result, and only then paginate. Filtering an already paginated dataset would silently omit relevant products.
6. **Tailwind CSS 4.** The Vite plugin generates utility classes at build time. Responsive Tailwind utilities live in the React components, with reusable class groups in `src/styles/ui.ts`. Both screens use a full-width, minimum-viewport-height shell without outer margins or a maximum width. `src/styles.css` contains only the Tailwind import, theme tokens, and base styles.
7. **Testable pure functions.** Filter validation, filtering, price formatting, pagination, URL parsing and serialization can be independently tested.

## Assumptions

- Only one category may be selected at a time, matching the category API endpoint.
- Multiple brands use OR logic; category, brand, price and search conditions use AND logic.
- Price bounds are inclusive and in USD, matching the dummy API's example data. An empty bound is unlimited. Invalid or reversed bounds display validation feedback.
- Products without a brand remain visible when no brand is selected and display "Not specified" in the detail screen.
- Eight items are displayed per page to mirror the reference's 4 × 2 desktop grid.
- Brands are based on the complete currently fetched category, not only on the current page. Selected brands remain visible even if unavailable in the new category so they can be removed.
- The Apply button is retained from the mockup; price filters actually update as the user types. Apply focuses results and closes the filter panel on mobile.
- Search in the listing is immediate and client-side. The details header search submits to the listing.
- Products, prices and reviews are real DummyJSON sample data rather than the illustrative data in the reference. Cart, login and checkout are intentionally outside the assessment scope.

## Tests

The test suite mocks fetch responses for deterministic behavior and checks combined filtering, multiselect, brand extraction, price validation, URL round-tripping, pagination clamping/reset, category API usage, no-result states, API failure/retry, direct routing and preservation of filters after detail navigation.

## Deployment and submission

### GitHub repository

1. Create an empty repository in your GitHub account.
2. From this project directory:

```bash
git init
git add .
git commit -m "Build product listing and detail assessment"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

### Demo on Vercel

1. Sign into https://vercel.com and choose **Add New > Project**.
2. Import the repository created above.
3. Select Vite. Keep the build command as `npm run build` and output directory as `dist`.
4. Deploy. The supplied `vercel.json` supports directly opening product detail routes.
5. Add your GitHub repository URL and generated Vercel deployment URL to your submission.

For Netlify, the supplied `public/_redirects` provides the SPA fallback. Use `npm run build` and publish `dist`.

No GitHub repository or deployment URL has been pre-created; these steps use your own account.

## Improvements if given more time

- Implement server-side search/filter/pagination for production-sized catalogues.
- Add query caching and background revalidation.
- Add request timeout and richer runtime response schema validation.
- Add end-to-end browser tests with network mocking and CI.
- Persist scroll position when returning from details.
- Add sort options, richer image gallery controls and review pagination.
- Extend accessibility testing with automated audits and screen readers.
