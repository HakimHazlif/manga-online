# Manga Reader Technical Specification

This document details the implementation of the Manga Reader, the core feature of the application. The reader is designed to handle large image assets, support multiple viewing modes, and provide a seamless navigation experience.

## ⚙️ State Management

The reader uses a dedicated **React Context** (`ReaderProvider`) and `useReducer` to manage its complex state, as this state is highly volatile and specific to the reading experience.

### 1. Reader State (`ReaderState`)
- **`pages`**: An array of `PageTypes` currently loaded.
- **`viewMode`**: Either `vertical` (continuous scroll) or `horizontal` (page-by-page).
- **`fitSize`**: A numeric scale (1-5) that controls the image width via `fitSizeMap`.
- **`readDirection`**: `to-left` (standard manga) or `to-right` (webtoons/western).
- **`currentPage`**: The currently active page object.
- **`pageSlugs`**: Tracks the `prevSlug` and `nextSlug` to enable cross-chapter navigation.

### 2. UI Toggles (`ReaderTogglesState`)
Separated from the main state to prevent unnecessary re-renders of the image content.
- **`showHeader` / `showFooter`**: Controls the visibility of the reader's navigation bars.
- **`preventMouseEvents`**: A guard state that disables UI interaction during specific transitions.

---

## 🚀 Key Features Implementation

### 1. Viewing Modes
- **Vertical Mode**:
  - Images are rendered in a continuous list.
  - `PageImage` uses `scrollIntoView` with `behavior: 'instant'` to jump to the `currentPage` upon loading.
- **Horizontal Mode**:
  - Images are rendered individually.
  - Integrates `HorizontalPagesNavigation` to allow sliding between pages.

### 2. Dynamic Fit-Sizing
To allow users to customize the image width, the reader uses a `fitSizeMap`:
- **Mapping**: `1: '24rem'`, `2: '32rem'`, `3: '38rem'`, `4: '48rem'`, `5: '60rem'`.
- **Implementation**: The `fitSize` value from state is passed to the `style={{ width: ... }}` attribute of the `img` tag in `PageImage`.

### 3. Navigation Logic
The reader handles both intra-chapter and inter-chapter navigation.

- **Intra-chapter**: Increments/decrements the current page slug and uses `router.push` with `{ scroll: false }`.
- **Inter-chapter**: 
  - When `isFirstPage` is true and `prevSlug` exists $\rightarrow$ Redirects to the last page of the previous chapter.
  - When `isLastPage` is true and `nextSlug` exists $\rightarrow$ Redirects to the first page of the next chapter.

---

## 🖼️ Image Rendering & Optimization

### 1. Lazy Loading
`PageImage` uses the native `loading="lazy"` attribute to prevent the browser from downloading all pages of a chapter at once, significantly improving initial load time.

### 2. Error Handling
If an image fails to load:
- An `onError` handler sets `imageError` to true.
- The component returns `null`, effectively removing the broken image from the layout to maintain a clean user experience.

### 3. Image URL Resolution
The `getPageImageURL` utility is used to construct the final image path using the manga slug, chapter slug, and image identifier, ensuring the frontend is decoupled from the backend's storage structure.

---

## 🛠️ Persistence
The following settings are synced with `localStorage` to ensure a consistent experience across sessions:
- `viewMode`
- `fitSize`
- `readDirection`

These are initialized in `initReaderState()` during the provider's creation.
