# State Management Architecture

This document describes the state management strategy for the Manga Online Frontend. The project employs a hybrid approach, using **Redux Toolkit**, **TanStack Query (React Query)**, and **React Context** to handle different types of state with specific responsibilities.

## 🏗️ Architecture Overview

The application distinguishes between **Global Client State**, **Server State**, and **Localized Contextual State**.

| Tool | State Type | Primary Responsibility | Lifecycle |
| :--- | :--- | :--- | :--- |
| **Redux Toolkit** | Global Client State | User session, authentication status, global theme. | Persistent across sessions (via localStorage). |
| **TanStack Query** | Server State | Remote data (Manga, Chapters, Comments), caching, synchronization. | Managed by cache keys, updated via invalidation. |
| **React Context** | Contextual State | Domain-specific settings (Reader mode), Socket connections, UI-specific flags. | Lifecycle of the Provider component. |

---

## 🔴 Redux Toolkit (Global Client State)

Redux is used exclusively for state that must be globally accessible and persists across the entire application session.

### Responsibilities
- **Authentication**: Tracking if a user `isLoggedIn`, their `User` profile data, and the current `status` (idle, loading, succeeded, failed).
- **Session Management**: Handling OAuth status (`isOAuth`) and tracking the `currentEmail` during verification flows.
- **Global UI Settings**: Managing the `theme` (Dark/Light) and syncing it with `localStorage`.
- **Global Error Handling**: Storing specific error messages for auth forms (e.g., `loginError`, `signupError`).

### Implementation Pattern
- **Slices**: Logic is encapsulated in `user.slice.ts`.
- **Async Integration**: Uses `createAsyncThunk` to trigger API services. The slice uses `extraReducers` and `addMatcher` to handle pending/fulfilled/rejected states across multiple auth actions.
- **Persistence**: The initial state for the theme is retrieved from `localStorage`.

---

## 🔵 TanStack Query (Server State)

React Query manages all data fetched from the backend API, removing the need to store remote data in Redux.

### Responsibilities
- **Caching**: Storing API responses to avoid redundant network requests.
- **Synchronization**: Keeping the UI in sync with the server using `invalidateQueries`.
- **Loading/Error States**: Providing built-in `isLoading` and `isError` flags for every request.

### Integration with Socket.io
The project implements a powerful synchronization pattern in the `SocketProvider`:
- When a `new_comment`, `comment_delete`, or `comment_update` event is received via WebSockets, the provider calls `queryClient.invalidateQueries` for the relevant comment keys.
- This triggers an automatic background refetch, ensuring the user sees the latest data without refreshing the page.

---

## 🟢 React Context (Contextual State)

Context is used for state that is too volatile for Redux or too localized for global state, but needs to be shared among a subtree of components.

### Use Cases
1.  **`SessionProvider`**: Bridges Redux and Context. It handles the initial `getMe` call on app mount and manages the DOM's dark mode class based on the Redux theme state.
2.  **`ReaderProvider`**: Manages complex, highly interactive state for the Manga Reader (e.g., `viewMode`, `fitSize`, `readDirection`, `currentPage`). It uses `useReducer` for complex state transitions and syncs settings to `localStorage`.
3.  **`SocketProvider`**: Manages the lifecycle of the Socket.io connection and provides the `socket` instance to the app.
4.  **`CommentsProvider`**: Tracks UI-specific state for the comment system, such as which comment field is open or the current target (`manga` vs `chapter`).

### When to use Context vs Redux/Query
- **Use Redux** if the state is a "Single Source of Truth" for the user's identity and global preferences.
- **Use React Query** if the state is a reflection of data stored in the database.
- **Use Context** if the state is a "UI Setting" or "Session Utility" that only a specific feature (like the Reader) needs to know about.

---

## 🔄 Integration Flow

### API $\rightarrow$ State $\rightarrow$ UI

1.  **Request**: A component triggers an action (e.g., `dispatch(AuthApiService.login(data))`).
2.  **Execution**: The **Service Layer** (`auth.api.service.ts`) uses the **Fetcher** (`Responser`) to call the **API Map**.
3.  **Update**:
    - For **Auth/User**: The result is handled by the Redux `userSlice`, updating `isLoggedIn` and `user` profile.
    - For **Content**: The data is returned to a hook using `useQuery`, which caches the result in TanStack Query.
4.  **Reflection**: The UI re-renders based on the `useAppSelector` (Redux) or `useQuery` (React Query) return values.
