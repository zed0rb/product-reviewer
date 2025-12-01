# Product Reviewer

A reactive web app to browse products and write reviews.

Built with **Vue 3 (Composition API) + TypeScript + Vite**, **Pinia**, **Vue Router**, **Axios**, **Bulma**, **JWT** auth, and **PocketBase** (v0.29.3) as the backend.

## ✨ Features

- **Auth**: Login / Register (email verification), JWT persisted in localStorage.
- **Products**:
  - List with search, category & sub-category filters, pagination.
  - Product details with cover, images carousel, PDFs, category tags.
  - Admin: create/update/delete product via modals (cover image required, multi images, PDFs).
- **Reviews**:
  - Users: create/update/delete a single review per product.
  - Admin: delete any review.
  - Pagination (10 per page).
- **Categories** (Admin only):
  - Two tables: Categories & Sub-categories.
  - Each row shows the number of products assigned.
  - Create / Update / Delete via modals.
  - Case-insensitive uniqueness checks (client & server friendly mapping).
- **User Page** (logged-in):
  - Tab 1: User information (name, email, role, avatar) with editable avatar/name and email change flow.
  - Tab 2: Change password (requires current password).
- **Notifications**:
  - Custom (no npm package).
  - Success & Error types, de-duplicated, auto-dismiss in sequence.
- **Validations**:
  - Client-side with vee-validate + yup.
  - Friendly server error mapping from PocketBase.

---

## 🧱 Tech Stack

- **Frontend**: Vue 3 + TypeScript + Vite
- **State**: Pinia
- **Router**: Vue Router
- **UI**: Bulma
- **HTTP**: Axios (no PocketBase JS client)
- **Backend**: PocketBase 0.29.3
- **Auth**: JWT (stored in localStorage)

---

## 🗂 Project Structure (high level)

```
src/
  assets/
  components/
    categories/
    forms/
    products/
    ui/
    user/
  composables/
    useNotifications.ts
    usePBErrorMapping.ts
    useProductAssets.ts
    useUsers.ts
    useCategoryCounts.ts
  config/
    env.ts           # PB URL + helpers
  router/
    index.ts
    routes.ts
  services/
    http.ts
    auth.service.ts
    users.service.ts
    products.service.ts
    reviews.service.ts
    categories.service.ts
  stores/
    auth.store.ts
    categories.store.ts
  types/
    auth.ts
    categories.ts
    products.ts
    reviews.ts
  validation/
    productSchemas.ts
    categorySchemas.ts
  views/
    LoginView.vue
    RegisterView.vue
    VerifyEmailView.vue
    ProductsListView.vue
    ProductDetailsView.vue
    CategoriesView.vue
    UserView.vue
    NotFoundView.vue
```
---

## 🔐 Roles & Access

- **administrator**
  - Can manage products and categories/sub-categories.
  - Can delete any review.
  - Can view User Page, Products, Categories.
- **user**
  - Can create/update/delete their own review.
  - Can view User Page, Products.
- **guest**
  - Can view Products list & details only.

Router guards:
- `/categories` → `meta.requiresAdmin`
- `/login` & `/register` are hidden for authenticated users.
- `/me` is visible only when authenticated.

---

## 🧩 Key Implementation Notes

### Auth & Session
- `auth.store.ts` handles:
  - login/register/logout
  - session persistence in localStorage (`auth.v1`)
  - token header injection with Axios
  - `authRefresh()` on app boot

### Users / Profile
- **UserPage** (`/me`):
  - **UserInfoCard**: edit profile in a modal (name + avatar), change email (request email change & redirect to `/verify` with query params).
  - **ChangePasswordForm**: requires current password; on success logs out and redirects to login.
- Avatar preview can be removed locally (UI swap) without immediately deleting on server; actual removal happens on submit.

### Products
- Admin forms use `FormData`:
  - cover image **required**
  - images (multi)
  - PDFs (application/pdf)
  - on update, sending empty array clears files as per PB rules (handled in services/components).

### Categories & Sub-categories
- Two tables with counts and admin actions via modals.
- **Case-insensitive** uniqueness checks done client-side (quick UX) and server errors are mapped nicely (PB unique validation).
- Blocking deletes via UX when there are assigned products (uses preloaded counts; no extra request).
- If a sub-category is moved to another category, products referencing it get reassigned accordingly.

### Reviews
- One review per user per product (enforced in UI; PB filtering used to check existing).
- Admin can delete any review.

### Notifications
- Custom queue:
  - Supports `success` & `error`.
  - Messages deduped while visible; each auto-dismisses 5s after the previous one disappears.

### Validation
- **vee-validate + yup** everywhere.
- `usePBErrorMapping` maps PocketBase field errors to user-friendly messages (e.g. unique violations, required fields, file sizes/types) and optionally a banner message for non-field errors.
- For deletes, `mapPBDeleteError` turns PB 4xx/5xx into friendly strings (e.g., relation constraints).

---
