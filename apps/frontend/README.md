# Manga Online Frontend

A modern frontend for reading and managing manga, built with Next.js and TypeScript.

## 🚀 Technology Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/) & [TanStack Query (React Query)](https://tanstack.com/query/latest)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [@radix-ui/themes](https://www.radix-ui.com/themes)
- **Forms & Validation**: [Formik](https://formik.org/) & [Yup](https://github.com/jquense/yup) / [Zod](https://zod.dev/)
- **API Client**: [Axios](https://axios-http.com/) & [Socket.io-client](https://socket.io/)
- **Testing**: [Jest](https://jestjs.io/) & [Cypress](https://www.cypress.io/)

## 🛠️ Installation & Setup

1. **Clone the repository**
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Set up environment variables**:
   Create a `.env` file in the root directory (see [Environment Configuration](#environment-configuration)).
4. **Run the development server**:
   ```bash
   npm run dev
   ```
   Access the app at [http://localhost:3000](http://localhost:3000).

## ⚙️ Environment Configuration

For more details on the internal architecture, see the [State Management Guide](docs/state-management.md).

The following environment variables are required:

| Variable          | Description                                                     | Example                        |
| :---------------- | :-------------------------------------------------------------- | :----------------------------- |
| `SERVER_URL`      | Base URL of the backend server (used for image rewrites)        | `http://localhost:8500`        |
| `SERVER_API_BASE` | Base URL for API requests (includes the `/api/v4` version path) | `http://localhost:8500/api/v4` |

## 📜 Available Scripts

| Script             | Description                                  |
| :----------------- | :------------------------------------------- |
| `npm run dev`      | Starts the Next.js development server        |
| `npm run build`    | Builds the application for production        |
| `npm run start`    | Starts the production server                 |
| `npm run lint`     | Runs ESLint to check for code quality issues |
| `npm run format`   | Formats code using Prettier                  |
| `npm test`         | Runs unit tests with Jest                    |
| `npm run cy:open`  | Opens Cypress Test Runner                    |
| `npm run cy:run`   | Runs all Cypress e2e tests                   |
| `npm run test:e2e` | Starts server and runs e2e tests headlessly  |

## 📂 Project Structure

- `src/app/`: Next.js App Router pages and layouts.
- `src/components/`: Reusable UI components.
  - `ui/`: Base atomic components (buttons, inputs, etc.).
  - `layout/`: Layout-specific components (header, sidebar).
- `src/features/`: Domain-driven features (auth, manga, chapter, comment, user, etc.).
  - Each feature contains its own `apis`, `components`, `hooks`, `services`, and `types`.
- `src/store/`: Redux store configuration and slices.
- `src/hooks/`: Global reusable hooks.
- `src/lib/`: Utility libraries and API fetchers.
- `src/config/`: Application and API configuration.
- `cypress/`: E2E test suites.
- `test/`: Jest setup and unit tests.

## 🎨 Development Conventions

- **TypeScript**: Strict typing is enforced. Avoid `any`.
- **Styling**: Use Tailwind CSS for utility-first styling.
- **Architecture**: Feature-based folder structure to ensure scalability.
- **API**: Centralized API services within each feature.

## 🧪 Testing

### Unit Testing

Run tests using Jest:

```bash
npm test
```

### E2E Testing

Run end-to-end tests using Cypress:

```bash
npm run cy:run
```
