# Custom Hooks Guide

This document provides a mapping of the custom hooks used across the Manga Online Frontend, their purpose, and implementation details.

## 🌐 Global State Hooks (`/hooks/globalState.hook.ts`)

These hooks provide typed access to the Redux store, ensuring type safety across the application.

| Hook | Purpose | Usage |
| :--- | :--- | :--- |
| `useAppDispatch` | Typed version of `useDispatch`. | `const dispatch = useAppDispatch();` |
| `useAppSelector` | Typed version of `useSelector`. | `const user = useAppSelector(state => state.user.user);` |
| `useAppStore` | Typed access to the entire Redux store. | `const store = useAppStore();` |

## 🛠️ UI & Interaction Hooks

These hooks handle common DOM interactions and UI state logic.

### `useClickOutside.ts`
Detects clicks outside of one or more specified elements.
- **Purpose**: Closing dropdowns, popups, or modals when the user clicks away.
- **Usage**: 
  ```typescript
  useClickOutside([ref1, ref2], () => setIsOpen(false));
  ```

### `useDropdown.ts`
A high-level wrapper for dropdown logic.
- **Purpose**: Manages open/closed state and handles "click outside" behavior automatically.
- **Usage**: 
  ```typescript
  const { isOpen, onToggle, dropdownRef, buttonRef } = useDropdown();
  ```

### `usePopup.ts`
Manages popup visibility with optional authentication checks.
- **Purpose**: Simplified popup toggling with built-in permission guards.
- **Usage**: 
  ```typescript
  const { isOpen, onToggle, onClose } = usePopup({ checkIsLoggedUser: true });
  ```

### `useIsOverflowing.ts`
Detects if an element's content exceeds its visible height.
- **Purpose**: Determining if "Show More" buttons or scrollbars should be displayed.
- **Usage**: 
  ```typescript
  const [ref, isOverflowing] = useIsOverflowing();
  ```

### `useResizeStars.ts`
Responsive size management for rating stars.
- **Purpose**: Dynamically changes star sizes based on window width breakpoints.
- **Usage**: 
  ```typescript
  const size = useResizeStars([20, 15, 10]); // [desktop, tablet, mobile]
  ```

## 📡 Data & Query Hooks

These hooks orchestrate data fetching and synchronization.

### `useSearchQuery.ts`
A generic hook for handling asynchronous search queries.
- **Purpose**: Encapsulates loading and error states for search-like operations.
- **Usage**: 
  ```typescript
  const { results, isLoading } = useSearchQuery({ 
    queryFn: () => api.search(query),
    enable: !!query 
  });
  ```

### `useUserList.ts` (The "Generic Resource" Hook)
A powerful high-order hook that generates a full set of CRUD operations for a given resource.
- **Purpose**: To standardize how lists, single items, and mutations (add/update/remove) are handled using TanStack Query.
- **How it works**: It accepts a configuration of API functions and returns a set of hooks (`useOne`, `useList`, `useAdd`, etc.).
- **Key Features**:
  - **Automatic Invalidation**: Automatically invalidates query caches upon successful mutations.
  - **Toast Integration**: Built-in success/error notifications.
  - **Auth Guard**: Ensures requests are only made if the user is logged in.
- **Usage**:
  ```typescript
  const { useOne, useList, useRemove } = useUserList({
    itemId: '123',
    cacheKeys: ['manga'],
    getOne: () => MangaService.getById('123'),
    getList: () => MangaService.getAll(),
    removeFromList: (id) => MangaService.delete(id),
  });

  const { data } = useOne(); // Fetches the single item
  ```
