# API and Service Layer Architecture

This document outlines the design and implementation pattern for data fetching and API mapping in the Manga Online Frontend. The project follows a layered architecture to separate endpoint definitions, request logic, and state management integration.

## 🏗️ Layer Overview

The data flow follows this path:
`Component/Hook` $\rightarrow$ `Service Layer` $\rightarrow$ `API Definition` $\rightarrow$ `Responser (Fetcher)` $\rightarrow$ `Backend API`

### 1. API Definition Layer (`[feature]/apis/*.api.ts`)
This layer acts as a "map" of the backend endpoints. It defines the URLs and the request configuration without executing any logic.

- **Responsibility**: Define endpoints, HTTP methods, and request body mappings.
- **Type Safety**: Uses the `EndpointRequest<U, O>` type to ensure consistency.
  - `U`: Type for URL arguments (if the URL is dynamic).
  - `O`: Type for Request Options/Body arguments.

**Example Pattern:**
```typescript
export const FEATURE_API = {
  getUserProfile: {
    url: ({ id }: { id: string }) => `${API_BASE}/users/${id}`,
    options: { method: 'GET', credentials: 'include' },
  } satisfies EndpointRequest<{ id: string }>,

  updateProfile: {
    url: `${API_BASE}/users/update`,
    options: (body: UpdateProfileFormData) => ({
      method: 'PATCH',
      credentials: 'include',
      body: JSON.stringify(body),
    }),
  } satisfies EndpointRequest<never, UpdateProfileFormData>,
};
```

### 2. Service Layer (`[feature]/services/*.service.api.ts`)
The service layer handles the execution of requests and integrates with the application state (e.g., Redux Toolkit).

- **Responsibility**: 
  - Orchestrate API calls using the `Responser` class.
  - Handle error mapping and default error messages.
  - Perform data transformation (e.g., converting API responses to plain objects using Response classes).
  - Wrap logic in `createAsyncThunk` for Redux integration.

**Example Pattern:**
```typescript
export class FeatureApiService {
  static updateProfile = createAsyncThunk(
    'feature/update-profile',
    async (body: UpdateProfileFormData, { rejectWithValue }) => {
      const defaultErrorMsg = 'Update failed';
      try {
        const result = await this.request({
          url: FEATURE_API.updateProfile.url,
          options: FEATURE_API.updateProfile.options(body),
          defaultErrorMsg,
        });
        return result;
      } catch (err) {
        return rejectWithValue((err as Error).message || defaultErrorMsg);
      }
    },
  );

  private static async request({ url, options, defaultErrorMsg }): Promise<DataType> {
    const fetcher = new Responser();
    return await fetcher.fetchOne<DataType>(url, { options, defaultErrorMsg });
  }
}
```

### 3. Fetcher Layer (`src/lib/api/fetcher.ts`)
The `Responser` class is the low-level engine that communicates with the network.

- **Responsibility**:
  - Execute `fetch` calls.
  - Handle authentication and automatic token refreshing (`SessionRefresher`).
  - Standardize response parsing (success, fail, error).
  - Manage global error handling and "Not Found" redirects.

**Key Methods**:
- `fetchOne<T>(url, args)`: Fetches a single resource.
- `fetchMany<T>(url, args)`: Fetches a paginated list, returning both data and metadata.

## 🛠️ How to create a new API flow

### Step 1: Define Types
Create necessary Request/Response types in `[feature]/types/`.

### Step 2: Map the Endpoint
Add the endpoint to `[feature]/apis/*.api.ts` using the `EndpointRequest` type. Define if the URL is static or a function and if the options require a body.

### Step 3: Implement the Service
Create a static method in `[feature]/services/*.service.api.ts`.
1. Use `createAsyncThunk` to define the action name and the async logic.
2. Call the `Responser` (usually via a private helper method in the service).
3. Wrap the call in a `try-catch` block and use `rejectWithValue` for error handling.
4. Transform the raw API response if a Response class exists for that entity.

## 📌 Summary Table

| Layer | File Location | Key Tool/Type | Primary Goal |
| :--- | :--- | :--- | :--- |
| **API Map** | `.../apis/*.api.ts` | `EndpointRequest` | What is the endpoint? |
| **Service** | `.../services/*.service.api.ts` | `createAsyncThunk` | How is the request executed? |
| **Fetcher** | `src/lib/api/fetcher.ts` | `Responser` | How do we talk to the server? |
