# Design System & Styling Guide

This document defines the visual language, color system, and styling conventions used in the Manga Online Frontend. The application uses **Tailwind CSS v4** with a custom theme defined in `src/app/globals.css`.

## 🎨 Color System

The project uses a semantic color system that adapts automatically between Light and Dark modes using CSS variables.

### 1. Primary Palette (Brand)
The primary red palette is used for calls to action, branding, and active states.

| Variable | Hex (approx) | Usage |
| :--- | :--- | :--- |
| `primary-50` | `#ffdcdf` | Very light backgrounds |
| `primary-300` | `#f35f6c` | Hover states / Light accents |
| `primary-400` | `#de4753` | **Main Brand Color** (Buttons, active icons) |
| `primary-600` | `#a22a34` | Darker accents |
| `primary-950` | `#26080a` | Deepest shade for contrast |

### 2. Semantic Surface Colors
Used for containers, panels, and backgrounds to create depth.

| Class/Var | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `background` | `#ffffee` | `#111e27` | Page background |
| `surface-1` | `#eaeadb` | `#1b2733` | Base panels, popups, cards |
| `surface-2` | `#eaeae3` | `#1f2f3c` | Inner elements, secondary panels |
| `surface-3` | `#fffff7` | `#25323d` | Tertiary elements, highlights |
| `surface-hover`| `#e1e0d4` | `#202b36` | Hover states for surface elements |

### 3. Text Hierarchy
Designed for readability and content priority.

| Class | Light Mode | Dark Mode | Priority |
| :--- | :--- | :--- | :--- |
| `color-1` | `black` | `white` | Primary text (Headings, Body) |
| `color-2` | `#101828` | `#e5e7eb` | Secondary text |
| `color-3` | `#1e2939` | `#d1d5dc` | Tertiary text |
| `color-4` | `#364153` | `#99a1af` | Muted text / Captions |
| `color-6` | `#6a7282` | `#4a5565` | Disabled or hint text |

---

## 📏 Typography & Layout

### Font Families
- **Cairo**: The primary font for the entire application (Arabic/English).
- **Almarai**: Secondary font used for specific sections.

### Typographic Scale
Defined in the theme as:
- `text-xs`: 10px
- `text-sm`: 12px
- `text-base`: 14px (Standard body text)
- `text-lg`: 16px
- `text-xl`: 18px

### Breakpoints
The application uses custom breakpoints to ensure a consistent experience across devices:
- **`xs`**: 425px
- **`base`**: 830px
- Standard Tailwind breakpoints (`sm`, `md`, `lg`, `xl`) are also used for general layout shifts.

---

## 🛠️ Styling Conventions

### 1. Dark Mode Implementation
Dark mode is handled via a `.dark` class on the root element. Use Tailwind's `dark:` modifier for component-specific overrides.
- **Logic**: Managed by the `SessionProvider` and `userSlice`.

### 2. Utility Patterns
The project defines several high-frequency utility classes in `globals.css`:

- **`padding-x`**: Responsive horizontal padding.
- **`positive-left`**: Responsive negative left offset.
- **`masking` / `edge-masking`**: Linear gradient masks used for fading images or text edges.
- **`skeleton`**: Pulse animation for loading states.

### 3. Directionality
The application is primarily **RTL (Right-to-Left)**.
- **Default**: `direction: rtl` on the body.
- **Override**: Use the `.direction-ltr` class for elements that must be Left-to-Right (e.g., certain English inputs).

---

## 🚀 Implementation Guide

When building new components:
1. **Colors**: Avoid using hardcoded hex values. Use `bg-primary-400`, `text-color-1`, or `bg-surface-1`.
2. **Responsiveness**: Start with mobile-first styles and use `sm:`, `md:`, `lg:` for larger screens.
3. **Spacing**: Use Tailwind's standard spacing scale (e.g., `p-4`, `m-6`, `gap-2`).
4. **Transitions**: Use `transition-colors duration-300` for interactive elements (like buttons).
