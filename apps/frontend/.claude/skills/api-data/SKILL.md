---
name: api-data
description: Inspect API contracts, Prisma models, services, and React Query hooks before implementing frontend data requirements.
---

# API Data Requirements

## Investigation

- Inspect the project's existing API endpoints, API constants, services, and React Query hooks before implementing a new request.
- Reuse existing APIs whenever they provide the required data.
- Do not create duplicate endpoints, services, or requests for data that can already be retrieved through an existing API.
- Use the Prisma schema files available in the project to identify relevant models, fields, types, enums, and relationships.
- Inspect related models to understand relationships and identify additional fields needed.
- Prisma models describe database structures, not necessarily API response structures. An API may return only selected fields or relationships.

## Define the data contract

- Determine which fields and related-model data the feature actually needs.
- Identify the necessary route parameters, query parameters, and request body fields.
- Determine whether counts, averages, totals, statuses, or other aggregated values are required.
- Verify whether existing APIs already provide those calculated values.
- Do not assume missing fields, relationships, calculated values, or response properties.

## Implement

- If no existing API provides the required data, add a method to an existing service if one is available for that endpoint; otherwise, create a dedicated service for the required model endpoints.
- Follow existing API constants, service, fetcher, and React Query conventions.
- Keep request and response types accurate and reuse existing types where appropriate.
- Do not duplicate fetching logic or introduce a parallel data-access pattern.

## Missing information

- If the required data or API contract cannot be established from the project files and implementation, explain exactly what is missing and ask the user before proceeding.
- Do not invent an endpoint, response shape, Prisma relationship, or calculated field.
