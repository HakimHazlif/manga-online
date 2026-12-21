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

| Method   | Endpoint                                    | Description                  | Params/Body                   |
| :------- | :------------------------------------------ | :--------------------------- | :---------------------------- |
| `GET`    | `/manga`                                    | Get all manga                | -                             |
| `GET`    | `/manga?sortBy=views&limit=10`              | Get popular manga            | -                             |
| `GET`    | `/manga?hot=true`                           | Get hot manga                | -                             |
| `GET`    | `/manga/search?q={query}`                   | Search manga by query        | `query`                       |
| `GET`    | `/manga/id/{id}`                            | Get manga details by ID      | `id`                          |
| `GET`    | `/manga/slug/{slug}`                        | Get manga details by slug    | `slug`                        |
| `GET`    | `/manga/slug/{slug}/similar`                | Get similar manga            | `slug`                        |
| `GET`    | `/manga/slug/{slug}/chapters`               | Get paginated chapters       | `slug`, `sortOrder`, `page`   |
| `GET`    | `/manga/slug/{slug}/all-chapters`           | Get all chapters for a manga | `slug`                        |
| `GET`    | `/manga/slug/{slug}/chapters/{chapterSlug}` | Get specific chapter details | `slug`, `chapterSlug`         |
| `GET`    | `/manga/mine?page={n}`                      | Manga the user can manage    | `page`                        |
| `POST`   | `/manga`                                    | Create a manga               | `FormData` (see below)        |
| `PATCH`  | `/manga/{id}`                               | Update a manga               | `id`, `FormData` or `{ hot }` |
| `GET`    | `/comictypes?limit=100`                     | Comic types for the form     | -                             |
| `GET`    | `/categories?limit=100`                     | Categories for the form      | -                             |
| `POST`   | `/categories`                               | Create a category            | `{ name, slug }`              |
| `DELETE` | `/manga/{id}`                               | Delete a manga               | `id`                          |

### Dashboard manga management

The `/dashboard/manga` page lists manga with `GET /manga/mine` and creates, edits and deletes them. The backend decides which manga the list contains: the user's own manga, or also other users' manga when the user's permissions allow managing them. Edit and delete buttons are shown according to the permissions below. Request types are in `src/features/manga/types/manga.d.ts`; form rules are in `src/features/manga/schema/manga.schema.ts`.

`MangaFormDialog` has four tabs, the same for create and edit: **المعلومات** (name, slug, status, type, author, artist, other names, release year, summary), **التصنيفات**, **الغلاف** and **الإعدادات** (`caution`, and `hot` for `manage_hot_manga`). A submit with errors opens the first tab that holds one.

| Action | Permission (backend)                 | Body                                                                                                                                                                                                |
| :----- | :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create | `add_manga`                          | `multipart/form-data`: `name`, `slug`, `statusId`; optional `author`, `artist`, `otherNames`, `releaseDate`, `summary`, `caution`, `typeId`, `categoryIds`, `cover`; `hot` needs `manage_hot_manga` |
| Edit   | `edit_manga` or `edit_any_manga`     | `multipart/form-data` with only the changed fields of the same list (an empty text clears a field; `cover=false` removes the cover). `hot` needs `manage_hot_manga`                                 |
| Delete | `delete_manga` or `delete_any_manga` | -                                                                                                                                                                                                   |

- **Type**: an existing comic type from `GET /comictypes`; types are managed on `/dashboard/comictypes`.
- **Categories**: any user with `add_manga` (or `edit_manga`) can select existing categories (`categoryIds`, sent as one JSON array; on edit the list replaces the old one). Users with `add_category` also see a form for new categories. They are created with `POST /categories` when the manga is saved, one by one, and then linked by id; a category that was created stays selected if a later step fails, so a retry does not repeat it.
- **Cover**: one image per manga. The backend converts it to WebP and serves it at `/img/manga/{slug}/cover.webp` (`getCoverUrlFormat`). Covers that were never uploaded this way are redirected by the backend to the legacy host.
- The form sends `FormData` built by `toMangaFormData` (`src/features/manga/utils`).

### Dashboard category details

`/dashboard/categories/[id]` shows one category and the manga bound to it. The page is opened with `manage_category_list` (checked by `DashboardGuard` through `dashboardDetailPages`, so `manage_categories` is neither needed nor enough). `manage_category_list` only binds and unbinds manga: the edit and delete buttons of the category still need `edit_category` and `delete_category`. The backend checks each permission again.

| Action              | Request                                         | Permission             |
| :------------------ | :---------------------------------------------- | :--------------------- |
| Category and count  | `GET /categories/{id}/manage`                   | `manage_category_list` |
| Its manga           | `GET /categories/{id}/manage/manga?...`         | `manage_category_list` |
| Manga to add        | `GET /categories/{id}/manage/manga?bound=false` | `manage_category_list` |
| Bind one manga      | `POST /categories/{id}/manga/{mangaId}`         | `manage_category_list` |
| Unbind one manga    | `DELETE /categories/{id}/manga/{mangaId}`       | `manage_category_list` |
| Unbind all manga    | `DELETE /categories/{id}/manga`                 | `manage_category_list` |
| Edit the category   | `PATCH /categories/{id}`                        | `edit_category`        |
| Delete the category | `DELETE /categories/{id}`                       | `delete_category`      |

- The manga list takes the same query as `/dashboard/manga` (`toMangaListQuery`), so `MangaListControls` and `useMangaListParams` are reused; the backend limits every query to the category.
- Unbinding cannot be undone, so every unbind (one, the selected ones, all) opens `UnbindConfirmation`, whose confirm button is disabled for 7 seconds and shows the seconds left. The manga themselves are never deleted.
- There is no bulk unbind endpoint: the selected manga are unbound with one request each.
- The category cannot be deleted while it has manga: the button is disabled while `mangaCount` is above `0`, and the backend answers `409`.
- The "add manga" popup (`BindMangaDialog`) keeps its search and page in local state, not in the URL.

### Dashboard comic type management

The `/dashboard/comictypes` page is shown to users with `manage_comictypes`. Buttons are shown according to the permissions below. The label has 2 to 250 characters.

| Action | Request                       | Permission          | Body        |
| :----- | :---------------------------- | :------------------ | :---------- |
| List   | `GET /comictypes/manage?page` | `manage_comictypes` | -           |
| Create | `POST /comictypes`            | `add_comictype`     | `{ label }` |
| Edit   | `PATCH /comictypes/{id}`      | `edit_comictype`    | `{ label }` |
| Delete | `DELETE /comictypes/{id}`     | `delete_comictype`  | -           |

Each listed type has a `mangaCount`. The delete button is disabled while it is above `0`, and the backend answers `409` to such a delete.

The status list comes from `GET /manga/statuses`, which requires `read_manga_statuses`.

The `/dashboard/hot-manga` page is shown to users with the `manage_hot_manga` permission. It lists `GET /manga?hot=true`, searches with `GET /manga/search?q={query}`, and adds or removes a manga with `PATCH /manga/{id}` and body `{ hot: boolean }`.

The search panel of that page has two modes:

- **Popular list** (default): `GET /manga?sortBy=views&limit=10` (fetched with `cache: 'no-store'` so a deleted manga is never offered), shown under the search bar. Each row adds the manga to the hot list, or removes it if it is already hot.
- **Search results**: the search runs while the user types, after a 300 ms pause, and only for a trimmed term of two or more letters. The results replace the popular list; when the term gets under two letters the popular list is shown again.

After a removal, an undo notice is shown for 15 seconds. It is for the last removed manga only, so a new removal replaces it. Undo sends `PATCH /manga/{id}` with `{ hot: true }`. The notice disappears when the time ends, after the undo, or when that manga is added again from a list.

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
