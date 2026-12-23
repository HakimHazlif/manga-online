# UI Component Library

This document maps the reusable atomic components found in `src/components/ui`. These components are designed to ensure visual consistency and reduce code duplication across the application.

## 🔘 Buttons (`/ui/buttons`)

Buttons are built on top of `BaseButton` to maintain a consistent transition and font style.

| Component         | Description                                                           | Key Props                         |
| :---------------- | :-------------------------------------------------------------------- | :-------------------------------- |
| `BaseButton`      | The foundation button with basic styles (font-cairo, rounded-md).     | `children`, `className`           |
| `SolidButton`     | High-emphasis button with primary background.                         | `background`, `color`, `paddings` |
| `OutlineButton`   | Medium-emphasis button with a primary border.                         | `paddings`                        |
| `ArrowButton`     | Button with directional arrow icons.                                  | -                                 |
| `CircularButton`  | Round button for icons.                                               | -                                 |
| `XButton`         | Close/cancel button.                                                  | -                                 |
| `ThemeToggle`     | Toggle switch for application theme.                                  | -                                 |
| `ViewModeToggle`  | Switch between different reading/view modes.                          | -                                 |
| `AuthButtons`     | Grouped buttons for authentication flows.                             | -                                 |
| `GoogleButton`    | Specialized button for Google OAuth.                                  | -                                 |
| `LogoutButton`    | Action button for session termination.                                | -                                 |
| `SubmitionButton` | Button designed for form submissions (often includes loading states). | -                                 |

## 📦 Containers (`/ui/containers`)

Layout primitives used to structure pages and sections.

| Component       | Description                                                                 | Key Props                                         |
| :-------------- | :-------------------------------------------------------------------------- | :------------------------------------------------ |
| `FlexContainer` | A flexible layout wrapper with configurable alignment and gap.              | `direction`, `gap`, `alignItems`, `jusifyContent` |
| `Wrapper`       | A centered, shadowed card container for focused content (e.g., Auth forms). | `children`                                        |
| `Page`          | Standard page layout wrapper.                                               | -                                                 |
| `Popup`         | Modal overlay container.                                                    | -                                                 |
| `Surface`       | Generic surface layer for elevation.                                        | -                                                 |
| `Backdrop`      | Semi-transparent overlay for modals/popups.                                 | -                                                 |
| `CardsSlider`   | Horizontal scrolling container for cards.                                   | -                                                 |
| `AuthWrapper`   | Specialized container for authentication pages.                             | -                                                 |

## 💧 Drops/Dropdowns (`/ui/drops`)

Interactive menus and selection overlays.

| Component         | Description                                               | Key Props |
| :---------------- | :-------------------------------------------------------- | :-------- |
| `Dropdown`        | Generic dropdown menu.                                    | -         |
| `ProfileDropdown` | User-specific menu containing profile and settings links. | -         |
| `GuestDropdwon`   | Dropdown displayed to unauthenticated users.              | -         |

## 📭 Empty States (`/ui/empty`)

Components used when no data is available.

| Component    | Description                                            | Key Props |
| :----------- | :----------------------------------------------------- | :-------- |
| `EmptyCover` | Placeholder image/cover when a manga cover is missing. | -         |

## ⚠️ Errors (`/ui/errors`)

Error notification components.

| Component   | Description                                                     | Key Props |
| :---------- | :-------------------------------------------------------------- | :-------- |
| `AuthError` | Standardized error message display for authentication failures. | -         |

## 🖋️ Headings (`/ui/headings`)

Typographic scale for consistent titles and headers.

| Component             | Description                                    | Usage                     |
| :-------------------- | :--------------------------------------------- | :------------------------ |
| `Heading.FirstLevel`  | Largest title (h1), used for main page titles. | `text-2xl` to `text-5xl`  |
| `Heading.SecondLevel` | Section title (h2), used for major sections.   | `text-xl` to `text-4xl`   |
| `Heading.ThirdLevel`  | Subsection title (h3).                         | `text-lg` to `text-3xl`   |
| `Heading.FourthLevel` | Smallest title (h4).                           | `text-base` to `text-2xl` |

## 🖼️ Images (`/ui/images`)

Components for handling visuals, avatars, and brand assets.

| Component           | Description                                        | Key Props |
| :------------------ | :------------------------------------------------- | :-------- |
| `Avatar`            | Standard user profile image.                       | -         |
| `GuestAvatar`       | Default avatar for unauthenticated users.          | -         |
| `GuestAvatarButton` | Trigger for guest account actions.                 | -         |
| `ImageAura`         | Image wrapper with a glow/aura effect.             | -         |
| `ImageContainer`    | Standardized image wrapper for layout consistency. | -         |
| `ImageViewer`       | Full-screen or enlarged image view.                | -         |
| `Logo`              | Project brand logo.                                | -         |

## ⌨️ Inputs (`/ui/inputs`)

Form elements for user interaction.

| Component        | Description                                                                                     | Key Props                                                                                                                                                                           |
| :--------------- | :---------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `InputField`     | Standard text input field.                                                                      | -                                                                                                                                                                                   |
| `TextArea`       | Multi-line text input.                                                                          | -                                                                                                                                                                                   |
| `ExpandTextarea` | TextArea that expands as the user types.                                                        | -                                                                                                                                                                                   |
| `Selector`       | Accessible dropdown used for every select input (instead of `<select>` or `Field as="select"`). | `title`, `selectedValue`, `setSelectedValue`, `options`, `placeholder`, `disabled`, `note`, `noteTone`, `errorName` (Formik forms only), `hideLabel`, `className`, `labelClassName` |
| `CommentInput`   | Specialized input for adding comments.                                                          | -                                                                                                                                                                                   |

## 🧵 Lines (`/ui/lines`)

Visual elements for structuring conversation or threaded data.

| Component           | Description                                         | Key Props |
| :------------------ | :-------------------------------------------------- | :-------- |
| `Thread`            | Base component for a comment thread.                | -         |
| `CommentThread`     | Specifically styled thread for user comments.       | -         |
| `ShowRepliesThread` | Trigger and container for revealing nested replies. | -         |

## ⏳ Loading (`/ui/loading`)

Visual indicators for asynchronous operations.

| Component            | Description                                    | Key Props       |
| :------------------- | :--------------------------------------------- | :-------------- |
| `Spinner`            | Circular loading indicator.                    | `size`, `color` |
| `Skeleton`           | Ghost elements for content loading states.     | -               |
| `LoadingUserComment` | Specialized skeleton for user comment entries. | -               |

## ⭐ Rating (`/ui/rating`)

Components for user feedback and score display.

| Component   | Description                          | Key Props |
| :---------- | :----------------------------------- | :-------- |
| `Rating`    | Interactive star-rating input.       | -         |
| `RatingBox` | Read-only display of a rating value. | -         |
| `Star`      | Individual star icon/component.      | -         |

## 🔤 Text (`/ui/text`)

Typography primitives for specialized text handling.

| Component        | Description                                            | Key Props |
| :--------------- | :----------------------------------------------------- | :-------- |
| `Text`           | Base text component for consistent styling.            | -         |
| `ExpandableText` | Text that truncates and provides a "show more" option. | -         |

## 🔔 Toasters (`/ui/Toasters`)

Global notification system.

| Component    | Description                        | Key Props |
| :----------- | :--------------------------------- | :-------- |
| `AppToaster` | Container for toast notifications. | -         |

## 🛠️ Specialized Components (`/ui`)

Complex components that combine multiple atomic elements.

| Component            | Description                               | Key Props                           |
| :------------------- | :---------------------------------------- | :---------------------------------- |
| `DeleteConfirmation` | Modal for confirming destructive actions. | `onDelete`, `onClose`, `isDeleting` |
| `Pagination`         | Dynamic page navigation with range logic. | `totalPages`, `range`               |

---

## 🛠️ Development Guidelines

- **Extending Buttons**: Always extend `BaseButton` to ensure consistency in transitions and font families.
- **Layouts**: Prefer `FlexContainer` for `div` wraps to keep JSX cleaner and more semantic.
- **Typography**: Use `Heading` levels instead of raw `h1-h4` tags for responsive font sizes.
- **Components**: When creating a new UI element, check if it fits into one of the existing categories before creating a standalone component.
