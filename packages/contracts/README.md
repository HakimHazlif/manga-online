# @manga-online/contracts

Enums and types that cross the API, shared by `apps/backend` and `apps/frontend`.

## What belongs here

- Values and shapes sent over HTTP: enums, response shapes, request bodies.
- Not here: `class-validator` DTO classes, Prisma or TypeORM models, domain
  interfaces with relations or secrets, React and UI types.

## Conventions

- Enums are `as const` objects with a type of the same name, so their values
  are assignable to and from Prisma's generated string unions.
- Types with dates take `TDate`, which defaults to `string` (what JSON carries).
  The backend passes `Date`.

## Building

Apps import the compiled `dist/`. `npm install` at the repository root builds it.
After editing a contract run `npm run build:contracts`, or keep
`npm run watch:contracts` running while developing.
