---
name: styling
description: Styling conventions, design tokens, CSS, and Tailwind CSS usage.
---

# Styling Guidelines

- Follow the styling solution already adopted by the project.
- Do not introduce a second styling system.
- Prefer reusable design tokens for colors, spacing, typography, and borders.
- Avoid arbitrary values when existing design tokens are available.
- Keep styles consistent across the application.
- Avoid excessive CSS overrides and specificity conflicts.
- Avoid inline styles unless values are dynamic.
- Use CSS variables for shared design values when appropriate.
- Keep responsive styles close to the component they belong to.

## Tailwind CSS

- Reuse existing utility classes and project conventions.
- Avoid unnecessarily long class lists.
- Extract repeated styling into reusable components or utilities when justified.
- Do not create custom CSS for something already supported by the project's Tailwind configuration.
- Follow the project's configured Tailwind version and syntax.
- Verify the installed Tailwind version and project configuration before using version-specific features.
