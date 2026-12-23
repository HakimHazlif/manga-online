---
name: typescript
description: TypeScript type-safety and API-contract standards for the Manga Online frontend.
---

# TypeScript Standards

- Follow the project's existing TypeScript configuration, typing conventions, and strictness settings.
- Prefer precise, explicit types that accurately represent data and behavior.
- Never use `any`. Use an appropriate concrete type, generic, `unknown`, or type narrowing instead.
- Avoid type assertions (`as`) unless explicitly justified and no type-safe alternative is practical.
- Do not suppress TypeScript errors with `@ts-ignore`, `@ts-nocheck`, or similar directives to hide problems.
- Avoid unnecessary type assertions, non-null assertions, and unsafe casts.
- Prefer type inference when the type is obvious and inference preserves type safety.
- Use generics when they improve type reuse without introducing unnecessary complexity.
- Preserve existing public interfaces and API contracts unless a change is explicitly required.
- Handle optional values, nullable values, and union types correctly.
- Narrow `unknown` values before accessing their properties or passing them to functions requiring more specific types.
- Reuse existing project types where appropriate instead of duplicating them.
- Do not introduce unnecessary abstractions, overloads, generic parameters, or complex conditional types.
- Do not weaken types merely to make code compile.
- Resolve type errors at their source rather than masking them.
