# Testing Guide

This document outlines the testing strategy and tools used to ensure the stability and correctness of the Manga Online Frontend. The project utilizes a multi-layered testing approach, primarily focusing on Unit and End-to-End (E2E) tests.

## 🧪 Unit & Component Testing (Jest & React Testing Library)

Unit tests focus on isolated pieces of logic, utility functions, and individual UI components.

### Tools

- **Jest**: The primary test runner and assertion library.
- **React Testing Library (RTL)**: Used for testing components from the user's perspective.
- **jsdom**: Simulates a browser environment in Node.js.

### Configuration

- **Environment**: Configured in `jest.config.ts`.
- **Mocks**: CSS and image imports are mocked using `identity-obj-proxy` and custom mocks in `src/__mocks__/`.
- **Global Setup**: `test/jest.setup.js` handles global mocks (like `fetch` and `window.matchMedia`).

### Testing Components with Providers

Since most components depend on Redux, TanStack Query, and Context, the project provides a custom render utility to avoid boilerplate in every test.

**Utility**: `renderWithProviders` (`src/__test__/utils/renderWithProviders.tsx`)

**Usage Example**:

```typescript
import { renderWithProviders } from '@/__test__/utils/renderWithProviders';

test('renders user profile', () => {
  renderWithProviders(<UserProfile />, {
    initialState: { user: { username: 'TestUser' } }
  });
  expect(screen.getByText('TestUser')).toBeInTheDocument();
});
```

### Dashboard manga unit tests (`/dashboard/manga`)

Every unit of the route has a test next to it (`*.test.ts(x)`). They cover access control (`DashboardGuard`, `usePermissions`, `useAllowedPermission`, the permission-gated buttons and fields), how data is shown (loading, error, empty, list, pages), the mutations before, while and after they run, the hooks, the schema and the helpers.

| Area                         | Tests                                                                                                                                                                                        |
| :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route protection             | `components/layout/protected/DashboardGuard.test.tsx`                                                                                                                                        |
| List and dialogs             | `MyMangaManager.test.tsx`, `MyMangaItem.test.tsx`, `MangaFormDialog.test.tsx`                                                                                                                |
| Details page                 | `MangaDetailsManager.test.tsx` (access, per-permission actions, delete and redirect)                                                                                                         |
| Chapter list (shared)        | `chapter/components/ChapterManagementPanel.test.tsx` (edit and delete judged per chapter), `ChapterListControls.test.tsx`                                                                    |
| List controls                | `dashboard/components/listControls/listControls.test.tsx`, `MangaListControls.test.tsx`                                                                                                      |
| URL state and query building | `dashboard/utils/listParams`, `mangaListParams`, `chapterListParams`, `useListParams`, `useMangaListParams`, `useChapterListParams`                                                          |
| Form tabs                    | `components/form/*.test.tsx` (`DialogTabs`, `InfoTab`, `CategoriesTab`, `CoverTab`, `SettingsTab`)                                                                                           |
| Hooks                        | `useMyManga` (also `useManagedManga`), `useMyChapters`, `useMangaMutations`, `useCoverDraft`, `useMangaStatuses`, `useAllowedPermission`, `usePermissions`, `useCategories`, `useComictypes` |
| Services                     | `manga.api.service` (dashboard requests), `chapter.api.service` (`getMine`), `category.api.service`, `comictype.api.service`                                                                 |
| Helpers                      | `getMangaPermissions`, `formatMangaStat`, `getCoverUrlFormat`, `toMangaFormData`, `manga.schema`                                                                                             |

Conventions used by these tests:

- **Shared helpers** are in `src/__test__/utils/dashboardManga.tsx` (`makeManga`, `makeCategory`, `pageOf`, `jsonResponse`, `createHookWrapper`, `loggedInState`, `makeManagedChapter`, `chapterPageOf`) and `renderInFormik.tsx` (renders a form tab in a real Formik form and exposes its values).
- **Components** are tested with their hooks mocked, so each suite checks one unit. Services are tested by mocking `global.fetch`.
- **Use relative paths in `jest.mock(...)`.** An `@/` alias in `jest.mock` is not resolved in this project, although the same alias works in `import`.
- **Formik turns an empty string into `undefined` before it validates.** Test schemas with `validateYupSchema` from Formik when an empty field is allowed.
- **Type-check:** the `expect` types of Cypress (chai) clash with Jest's in every test file, so `tsc` reports `toBeInTheDocument`, `toEqual` or `it.each` errors in test files. The existing tests report the same errors.

---

## 🌐 End-to-End Testing (Cypress)

E2E tests validate entire user flows by interacting with the real application in a browser.

### Tools

- **Cypress**: Handles the full test lifecycle from navigation to assertion.

### Configuration

- **Base URL**: `http://localhost:3000` (defined in `cypress.config.ts`).
- **Environment**: API URL is configured via `cypress.env.json` or `cypress.config.ts`.
- **Spec Location**: Tests are located in `cypress/e2e/**/*.cy.ts`.

### Key Test Flows

- **Home Page**: Basic page load and rendering.
- **Authentication**: Login, Signup, and session persistence.
- **Manga Reader**: Page navigation and view mode toggling.

### Running E2E Tests

| Command            | Description                                         |
| :----------------- | :-------------------------------------------------- |
| `npm run cy:open`  | Opens the interactive Cypress Test Runner.          |
| `npm run cy:run`   | Runs all tests headlessly.                          |
| `npm run test:e2e` | Starts the dev server and runs tests automatically. |

---

## ⚠️ Integration Testing (Note)

**Current Status**: Not yet implemented.

Integration tests, which would test the interaction between multiple modules (e.g., Service $\rightarrow$ Store $\rightarrow$ Component) without a full browser, are planned for future development. Currently, this gap is partially filled by:

- Unit tests for Services (using mocked API calls).
- E2E tests for full feature flows.

---

## 🚀 Testing Workflow Summary

| Level           | Tool       | Focus              | Environment  | Speed |
| :-------------- | :--------- | :----------------- | :----------- | :---- |
| **Unit**        | Jest / RTL | Logic, Components  | Node (jsdom) | Fast  |
| **E2E**         | Cypress    | User Flows         | Browser      | Slow  |
| **Integration** | -          | Module Interaction | -            | TBD   |
