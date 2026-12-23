---
name: performance
description: Avoid unnecessary client-side work, rendering, network requests, and media costs in Next.js and React.
---

# Performance

- Prefer Server Components to minimize client-side JavaScript.
- Use Client Components only when client-side interactivity or browser APIs are required.
- Avoid unnecessary client-side dependencies.
- Dynamically import heavy client-side components when appropriate.
- Avoid unnecessary re-renders and expensive calculations.
- Optimize images and media using the project's existing Next.js conventions.
- Avoid rendering large lists without appropriate pagination or virtualization.
- Avoid unnecessary network requests.
- Do not disable caching or introduce `no-store` without a clear reason.
- Preserve existing caching and data-fetching behavior unless the task requires a change.
- Measure or verify suspected performance problems rather than introducing speculative optimizations.
