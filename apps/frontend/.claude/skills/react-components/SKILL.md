---
name: react-components
description: React component, hooks, state, and rendering guidelines for the frontend.
---

# React Component Guidelines

- Avoid unnecessary `useState`, `useEffect`, and `useMemo`.
- Do not use effects for calculations that can be performed during rendering.
- Use effects for synchronization with external systems, not as a default mechanism for deriving state.
- Avoid prop drilling when an existing context or state-management solution is appropriate.
- Extract reusable logic into custom hooks when doing so improves readability and reuse.
- Keep JSX readable and avoid deeply nested conditional expressions.
- Use early returns for conditional rendering when appropriate.
- Use stable and meaningful keys when rendering lists.
- Follow the project's existing state-management conventions.
