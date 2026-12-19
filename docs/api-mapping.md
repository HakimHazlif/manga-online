# API Mapping Guide

This document provides a comprehensive mapping of the backend APIs used by the Manga Online Frontend. All endpoints are relative to the `SERVER_API_BASE` environment variable.

## 🔐 Authentication (`/auth`)

| Method  | Endpoint                       | Description                     | Body/Params                      |
| :------ | :----------------------------- | :------------------------------ | :------------------------------- |
| `POST`  | `/auth/signup`                 | Create a new user account       | `SignupFormData`                 |
| `POST`  | `/auth/login`                  | User login                      | `LoginFormData`                  |
| `GET`   | `/auth/refresh`                | Refresh session token           | -                                |
| `GET`   | `/auth/logout`                 | Terminate session               | -                                |
| `POST`  | `/auth/resend-verification`    | Resend email verification token | `ResendTokenBody`                |
| `PATCH` | `/auth/{process}/{token}`      | Confirm email verification      | `process`, `token`               |
| `POST`  | `/auth/password-forget`        | Request password reset          | `PasswordForgetData`             |
| `PATCH` | `/auth/password-reset/{token}` | Reset password                  | `token` (URL), `password` (Body) |
| `PATCH` | `/auth/update-username`        | Change username                 | `UpdateUsernameFormData`         |
| `PATCH` | `/auth/update-email`           | Change email address            | `EmailFormData`                  |
| `PATCH` | `/auth/update-password`        | Change password                 | `PasswordFormData`               |

## 📚 Manga (`/manga`)

_Note: The internal route constant is `manga`._

| Method   | Endpoint                                    | Description                                            | Params/Body                    |
| :------- | :------------------------------------------ | :----------------------------------------------------- | :----------------------------- |
| `GET`    | `/manga`                                    | Get all manga                                          | -                              |
| `GET`    | `/manga?sortBy=views&limit=10`              | Get popular manga                                      | -                              |
| `GET`    | `/manga?hot=true`                           | Get hot manga                                          | -                              |
| `GET`    | `/manga/search?q={query}`                   | Search manga by query                                  | `query`                        |
| `GET`    | `/manga/id/{id}`                            | Get manga details by ID                                | `id`                           |
| `GET`    | `/manga/slug/{slug}`                        | Get manga details by slug                              | `slug`                         |
| `GET`    | `/manga/slug/{slug}/similar`                | Get similar manga                                      | `slug`                         |
| `GET`    | `/manga/slug/{slug}/chapters`               | Get paginated chapters                                 | `slug`, `sortOrder`, `page`    |
| `GET`    | `/manga/slug/{slug}/all-chapters`           | Get all chapters for a manga                           | `slug`                         |
| `GET`    | `/manga/slug/{slug}/chapters/{chapterSlug}` | Get specific chapter details                           | `slug`, `chapterSlug`          |
| `GET`    | `/manga/mine?{query}`                       | Manga the user can manage (filtered, searched, sorted) | see `toMangaListQuery`         |
| `GET`    | `/manga/mine/{id}`                          | One manga the user may manage (403 otherwise)          | `id`                           |
| `GET`    | `/manga/mine/{id}/chapters?{query}`         | ALL chapters of that manga, whoever created them       | `id`, see `toChapterListQuery` |
| `GET`    | `/chapters/mine?{query}`                    | Chapters the user can manage                           | see `toChapterListQuery`       |
| `POST`   | `/manga`                                    | Create a manga                                         | `FormData` (see below)         |
| `PATCH`  | `/manga/{id}`                               | Update a manga                                         | `id`, `FormData` or `{ hot }`  |
| `GET`    | `/comictypes?limit=100`                     | Comic types for the form                               | -                              |
| `GET`    | `/categories?limit=100`                     | Categories for the form                                | -                              |
| `POST`   | `/categories`                               | Create a category                                      | `{ name, slug }`               |
| `DELETE` | `/manga/{id}`                               | Delete a manga                                         | `id`                           |

### Dashboard lists: filters, search and sorting

The state of every dashboard list lives in the URL (`useListParams`), so a list can be shared, reloaded and used with the back button. A change of a filter, the search or the sort goes back to page 1.

- **`/dashboard/manga`** (`toMangaListQuery`): `search` (name, slug, other names; at least 2 characters), `statusId`, `typeId`, `author`, `artist`, `username` (creator; offered only with `edit_any_manga` or `delete_any_manga`), `sortBy` (`createdAt`, `views`, `releaseDate`), `sortOrder`, `page`.
- **`/dashboard/chapters`** and **`/dashboard/manga/{id}`** share `ChapterManagementPanel` and `ChapterListControls`. The `fields` prop chooses the optional controls: `mangaName` only on `/dashboard/chapters`; `mine` (`true` or `false`) only on the manga page. Both have `number`, `volume` (optional), `search` (name, slug), `username` (only with `edit_any_chapter` or `delete_any_chapter`), `sortBy` (`createdAt`, `number`, `views`).
- The creator filter matches the `username` (partial, case-insensitive). There is no users-list endpoint.

The backend checks every rule again: a user without permission gets 403 from `/manga/mine/{id}` and from the user filters, whatever the frontend shows.

### Dashboard manga details (`/dashboard/manga/{id}`)

The page loads `GET /manga/mine/{id}`; the backend allows `ADMIN`, an `edit_any_manga` / `delete_any_manga` user, or the owner with `edit_manga` / `delete_manga`. When it refuses, the page shows an error and requests no chapters. The chapter list shows every chapter of the manga; the edit and delete buttons of each chapter are decided separately: `edit_any_chapter` / `delete_any_chapter` for any chapter, `edit_chapter` / `delete_chapter` for the user's own.

### Dashboard manga management

The `/dashboard/manga` page lists manga with `GET /manga/mine` and creates, edits and deletes them. The backend decides which manga the list contains: the user's own manga, or also other users' manga when the user's permissions allow managing them. Edit and delete buttons are shown according to the permissions below. Request types are in `src/features/manga/types/manga.d.ts`; form rules are in `src/features/manga/schema/manga.schema.ts`.

`MangaFormDialog` has four tabs, the same for create and edit: **المعلومات** (name, slug, status, type, author, artist, other names, release year, summary), **التصنيفات**, **الغلاف** and **الإعدادات** (`caution`, and `hot` for `manage_hot_manga`). A submit with errors opens the first tab that holds one.

| Action | Permission (backend)                 | Body                                                                                                                                                                                                |
| :----- | :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create | `add_manga`                          | `multipart/form-data`: `name`, `slug`, `statusId`; optional `author`, `artist`, `otherNames`, `releaseDate`, `summary`, `caution`, `typeId`, `categoryIds`, `cover`; `hot` needs `manage_hot_manga` |
| Edit   | `edit_manga` or `edit_any_manga`     | `multipart/form-data` with only the changed fields of the same list (an empty text clears a field; `cover=false` removes the cover). `hot` needs `manage_hot_manga`                                 |
| Delete | `delete_manga` or `delete_any_manga` | -                                                                                                                                                                                                   |

- **Type**: an existing comic type from `GET /comictypes`; there is no way to create one here.
- **Categories**: any user with `add_manga` (or `edit_manga`) can select existing categories (`categoryIds`, sent as one JSON array; on edit the list replaces the old one). Users with `add_category` also see a form for new categories. They are created with `POST /categories` when the manga is saved, one by one, and then linked by id; a category that was created stays selected if a later step fails, so a retry does not repeat it.
- **Cover**: one image per manga. The backend converts it to WebP and serves it at `/img/manga/{slug}/cover.webp` (`getCoverUrlFormat`). Covers that were never uploaded this way are redirected by the backend to the legacy host.
- The form sends `FormData` built by `toMangaFormData` (`src/features/manga/utils`).

The status list comes from `GET /manga/statuses`, which requires `read_manga_statuses`.

The `/dashboard/hot-manga` page is shown to users with the `manage_hot_manga` permission. It lists `GET /manga?hot=true`, searches with `GET /manga/search?q={query}`, and adds or removes a manga with `PATCH /manga/{id}` and body `{ hot: boolean }`.

Only `manage_hot_manga` may send `hot`, on any manga; that permission cannot change other fields. `edit_manga` and `edit_any_manga` cannot change `hot`.

## 📖 Chapters (`/chapters`)

| Method | Endpoint                                         | Description                            | Params/Body                |
| :----- | :----------------------------------------------- | :------------------------------------- | :------------------------- |
| `GET`  | `/chapters?mangaId={id}...`                      | Get first chapter of a manga           | `mangaId`                  |
| `GET`  | `/manga/slug/{mangaSlug}/chapters/{chapterSlug}` | Get chapter by slugs (via Manga route) | `mangaSlug`, `chapterSlug` |

## 📝 Posts (`/posts`)

| Method | Endpoint                                           | Description      | Params/Body |
| :----- | :------------------------------------------------- | :--------------- | :---------- |
| `GET`  | `/posts?sortBy=createdAt&sortOrder=DESC&limit={n}` | Get recent posts | `limit`     |

The recent posts response `data` is `RecentPost[]` (`src/features/post/types/post.d.ts`): `Post` fields `id`, `title`, `createdAt`, the author as `user`, `manga` (`name`, `slug`) or `null`, and `commentsCount`.

## 📊 Dashboard (`/dashboard`)

All require an authenticated user and return the standard `{ status, data }` response. Each needs its own permission: `/dashboard/stats` needs `read_dashboard_stats`, `/dashboard/growth` needs `read_dashboard_growth`, and `/dashboard/recent-comments` needs `read_recent_comments`. Response types are in `src/features/dashboard/types/dashboard.d.ts`.

| Method | Endpoint                       | `data`            | Source models and rules                                                                                                                                                                                                                                                                                                                                 |
| :----- | :----------------------------- | :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET`  | `/dashboard/stats`             | `DashboardStats`  | Counts of `Manga`, `Chapter`, `Page`, `User`; `recent` counts `createdAt` in the last 30 days. `views` is the sum of `Manga.views`. `comments` counts `active` rows of `MangaComment`, `ChapterComment`, `PostComment`. `favorites` and `bookmarks` count manga and chapter records. `rating` is the average and count of `Rating.score` (`0` if none). |
| `GET`  | `/dashboard/growth?months={n}` | `MonthlyGrowth[]` | New `Manga`, `Chapter`, `User` rows per month, oldest first, including the current month and months with zero.                                                                                                                                                                                                                                          |
| `GET`  | `/dashboard/recent-comments`   | `RecentComment[]` | `active` comments from the three comment models, merged, newest first. `user` exposes only `id`, `username`, `avatar`, `providerId`.                                                                                                                                                                                                                    |

The manga status breakdown reuses `GET /manga/statuses` (`read_manga_statuses`), and the recent chapters list uses `GET /chapters/recent` (`read_recent_chapters`).

The "most viewed" list reuses `GET /manga?sortBy=views&limit=10`.

---

## 🛠️ Implementation Reference

To find the frontend implementation of these calls, refer to the following directories:

- **Endpoint Maps**: `src/features/[feature]/apis/*.api.ts`
- **Execution Logic**: `src/features/[feature]/services/*.service.api.ts`
- **Types**: `src/features/[feature]/types/`
