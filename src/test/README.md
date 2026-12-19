# Leegality test suite

This folder contains 51 passing tests across 11 test files, plus the existing fixture and setup modules. It is designed for the React/Vite/TypeScript/Tailwind assessment project, with the latest changes discussed: fixed category ordering, price filters committed on Apply, full-screen Loader, and the detail/listing loading states.

## Installation

1. Extract this archive into the project root so that its `src/test` folder merges with your existing `src/test` folder.
2. The new `src/test/App.test.tsx` and `src/test/products.test.ts` replace the original `src/App.test.tsx` and `src/utils/products.test.ts`. After checking that your own additional tests are preserved, remove those two original files to prevent duplicate execution.
3. No dependencies or Vite configuration changes are required. Existing `vite.config.ts` uses `./src/test/setup.ts`.
4. Run `npm test`, `npm run build` and `npm run lint`.

## Tests

| Test file                        | Tests | Coverage                                                                                                                                                                |
| -------------------------------- | ----: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| components/Filters.test.tsx      |     9 | Categories, stable selection order, search, brand multi-select, draft prices, Apply, validation, clear, error/retry, loading                                            |
| components/Header.test.tsx       |     4 | Controlled search, clearing, menu, submission and catalogue link                                                                                                        |
| components/Loader.test.tsx       |     3 | Visibility, busy state, fixed full-screen overlay and customization                                                                                                     |
| components/Pagination.test.tsx   |     4 | No pagination for one page, active page, previous/next, numbered page and boundaries                                                                                    |
| components/ProductCard.test.tsx  |     3 | Content, image, rating, card navigation and listing route state                                                                                                         |
| components/ProductGrid.test.tsx  |     2 | Renders supplied products, empty collection                                                                                                                             |
| components/ProductImage.test.tsx |     4 | Image attributes, eager/lazy loading, missing URL and broken URL fallback                                                                                               |
| components/Rating.test.tsx       |     3 | Decimal rating and boundaries                                                                                                                                           |
| components/Status.test.tsx       |     5 | Skeletons, error/retry, empty state                                                                                                                                     |
| App.test.tsx                     |     8 | Listing and detail routes, category API, combined filters, URL persistence, Apply behaviour, retry, pagination reset, overlays, detail gallery/reviews, missing product |
| products.test.ts                 |     6 | Filter combinations, brand logic, price validation, query parameters and pagination                                                                                     |

API requests are mocked for reliable tests without an internet connection. The suite was verified against a temporary reproduction of the project using the Tailwind source and the component changes shared in the conversation. Your local files were not changed. If you renamed components, removed skeleton exports or changed accessible labels, adapt the relevant test imports and queries.

To run only component tests: `npm test -- src/test/components`.

To run only the page integration tests: `npm test -- src/test/App.test.tsx`.
