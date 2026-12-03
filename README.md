# 🌿 EcoTrivia

E-commerce store for garden accessories: planters, tools, seeds, watering, decor and lighting.

| App | Stack | Command | URL |
|---|---|---|---|
| Frontend | React 19 + Vite + styled-components | `yarn ui:dev` | http://localhost:3000 |
| Backend | NestJS 11 | `yarn backend:dev` | http://localhost:8080/api |
| Shared | TypeScript types/utils | `yarn shared:build` | — |

## Getting started

```bash
yarn install
cp apps/backend/.env.example apps/backend/.env   # first time only — then fill in DATABASE_URL / DIRECT_URL
yarn db:migrate     # first time only — applies migrations to your database
yarn db:seed        # first time only — categories, sample products, admin user
yarn backend:dev    # terminal 1
yarn ui:dev         # terminal 2
# or both at once:
yarn dev
```

Vite proxies `/api/*` to the backend, so the frontend always calls relative `/api/...` URLs.

**Sign-in**

- **Customers** — the sign-in / create-account modal (header person icon, or `/login`, `/register`).
  Manual sign-up asks for name, email, Indian mobile number and password. "Continue with Google" is shown
  but disabled until Google OAuth is configured.
- **Admin** — `/admin/login` (a modal). Only emails listed in `ADMIN_EMAILS` (`apps/backend/.env`) can sign in:
  enter the email → a 6-digit code is emailed (valid 10 min, 5 tries, single use) → enter the code.
  Admins have no password, and a database rule enforces that. **Until an email provider is connected the code
  is printed in the backend terminal** (look for `[mail] … admin sign-in code`).

## Database — Postgres (Neon) via Prisma

The schema lives in [apps/backend/prisma/schema.prisma](apps/backend/prisma/schema.prisma) and is split across two Postgres schemas:

| Schema | Holds | Written by | Used for |
|---|---|---|---|
| `ingestdb` | **Tables** — `users`, `categories`, `products`, `product_images`, `carts`, `cart_items`, `orders`, `order_items` | The API (every insert/update/delete) | Source of truth |
| `semantic` | **Views** over `ingestdb` — `product_catalog`, `category_summary`, `cart_lines`, `order_summary`, `daily_sales`, `product_sales` | Nobody (read-only) | Storefront reads + reporting |

Rules:

- **Writes go to `ingestdb` tables only.** Reads that need joins or derived values use a `semantic` view
  (e.g. products are read from `semantic.product_catalog`, cart lines from `semantic.cart_lines`).
- **Tables** change through Prisma: edit `schema.prisma` → `yarn db:migrate` (creates + applies a migration).
- **Views** are hand-written SQL — Prisma does not generate them. To add or change one:
  1. Update/add its `view` block in `schema.prisma` (columns must match the SQL).
  2. `yarn workspace @ecotrivia/backend prisma migrate dev --create-only --name <change>`
  3. Write `CREATE OR REPLACE VIEW semantic.<name> AS ...` into the new `migration.sql`
     (`DROP VIEW` first if you remove or reorder columns), then `yarn db:migrate`.
  Never edit a migration that has already been applied.
- Two connection URLs in `apps/backend/.env`: `DATABASE_URL` (Neon **pooled**, used by the app) and
  `DIRECT_URL` (Neon **direct**, used by migrations). Never commit `.env`.
- Data-integrity `CHECK` constraints (no negative stock/prices, quantity > 0) are in the first migration.
- Production start runs `prisma migrate deploy` before the app (`start:prod`).

## Structure

```
apps/
  backend/src/
    main.ts                      # bootstrap: /api prefix, CORS, validation, port 8080
    app/
      app.module.ts              # wires all feature modules
      config/                    # env → typed config
      common/                    # guards (JWT, roles), decorators, filters, interfaces
      middlewares/               # request logger
      mail/                      # MailService (logs for now; plug a provider in later)
      features/
        auth/                    # register, login, me (JWT)
        users/                   # profile, admin user list
        categories/              # category catalogue + seed
        products/                # listing w/ filter/sort/pagination, admin CRUD + seed
        cart/                    # guest cart keyed by id stored in localStorage
        orders/                  # checkout from cart, my orders, admin list
  frontend/src/
    main.tsx
    app/
      app.tsx                    # providers + router
      home/                      # hero, categories, bestsellers, why-us, newsletter
      shop/                      # listing page + filters sidebar
      product-details/
      cart/                      # cart page + OrderSummary
      checkout/                  # checkout + order success
      auth/                      # login, register
      account/                   # order history (protected)
      not-found/
    components/                  # Button, Header, Footer, ProductCard, PriceTag, ...
    context/                     # AuthContext, CartContext
    hooks/                       # useAsync
    layouts/                     # MainLayout (header + outlet + footer)
    router/                      # routes, paths, ProtectedRoute
    services/                    # typed API clients (fetch wrapper)
    theme/                       # theme tokens + global styles
packages/
  shared-utility/src/lib/
    types/                       # Product, Category, Cart, Order, User, Paginated...
    constants/                   # currency, shipping threshold, limits
    utils/                       # formatPrice, calculateCartTotals, slugify
```

## Styling — "Botanical Living" design system

- **Colours** (`apps/frontend/src/theme/`): `palette.ts` holds tonal scales for Primary `#234B35`,
  Secondary `#A8B99A`, Tertiary `#C47B55` and Neutral `#252B25`. `colors.ts` maps them to semantic roles
  (`primary`, `primaryStrong`, `surfaceContainer`, `textMuted`, …). Components use `theme.colors.*` only — no raw hex.
- **Type**: Playfair Display for display/headline, Plus Jakarta Sans for title/body/label.
  Use the `textStyle('headlineLg')` mixin or the `<Heading>` / `<Text>` components.
- **Shape**: buttons, inputs and icon buttons are square; cards and panels use `radius.lg`.
- **Convention**: every component lives in its own folder as `Name.tsx` + `Name.style.ts` + `index.ts`.
  No styled-components or inline `style={{}}` inside `.tsx` files.
- **Shared components** (`src/components/`): Button (primary / secondary / inverted / outlined / tertiary / ghost / danger),
  IconButton, Icon, Heading / Text / Eyebrow, Badge, Card, ProgressBar, SearchInput, NavPill, form fields,
  PriceTag, Rating, QuantityInput, StatusMessage / Loader, ProductCard, ProductGrid, Header, Footer.

## Admin area

`/admin` (ADMIN role only; the API also enforces it on every `/api/admin/*` route, and re-checks `ADMIN_EMAILS`, so removing an email revokes access at once). The store is built
**section by section**, and every section follows the same shape:

| Layer | Where | Rule |
|---|---|---|
| Table | `ingestdb.<section>` | Admin writes here only |
| View | `semantic.<view>` | Storefront reads here only (e.g. only live / in-stock rows) |
| API | `GET /api/<section>` (public, from the view) + `/api/admin/<section>` (CRUD, from the table) | Two controllers, one service |
| Storefront UI | `src/components/<section>` | Fetches the public endpoint |
| Admin UI | `src/app/admin/<section>` + one line in `layouts/admin-layout/adminNav.ts` + a route | Full edit access |

Sections done: **Announcements** (scrolling bar above the header — add, edit, schedule, switch off, reorder).

## API overview

| Method | Path | Auth |
|---|---|---|
| GET | `/api/health` | — |
| POST | `/api/auth/register`, `/api/auth/login` | — |
| GET | `/api/auth/me` | user |
| GET | `/api/categories`, `/api/categories/:slug` | — |
| GET | `/api/products?category=&search=&minPrice=&maxPrice=&sort=&page=&pageSize=` | — |
| GET | `/api/products/featured`, `/api/products/:slug` | — |
| POST/PATCH/DELETE | `/api/products[/:id]` | admin |
| POST | `/api/cart` | — |
| GET | `/api/cart/:cartId` | — |
| POST | `/api/cart/:cartId/items` | — |
| PATCH/DELETE | `/api/cart/:cartId/items/:productId` | — |
| POST | `/api/orders` | optional |
| GET | `/api/orders/me` | user |
| GET | `/api/orders/:id` | optional |
| GET | `/api/orders` | admin |
| GET | `/api/users`, `/api/users/:id` | admin |
| PATCH | `/api/users/me` | user |
| GET | `/api/announcements` (live only, from `semantic.active_announcements`) | — |
| GET, POST | `/api/admin/announcements` | admin |
| PATCH, DELETE | `/api/admin/announcements/:id` | admin |
| PUT | `/api/admin/announcements/order` (body `{ ids }` in display order) | admin |

## Scripts

| Script | What it does |
|---|---|
| `yarn ui:dev` | Frontend dev server on :3000 |
| `yarn backend:dev` | Builds shared package, then Nest in watch mode on :8080 |
| `yarn dev` | Both together |
| `yarn build` | Production build of everything |
| `yarn typecheck` | Type-check all workspaces |
| `yarn test` | Backend unit tests (Jest) |
| `yarn db:migrate` | Create/apply Prisma migrations (dev) |
| `yarn db:seed` | Insert sample data + admin (insert-only, safe to re-run) |
| `yarn db:studio` | Browse the database in Prisma Studio |

## Next steps

- Payment gateway (Razorpay / Stripe) — orders are created as `PENDING`
- Product images (S3/Cloudinary) — cards show a 🪴 placeholder when `imageUrl` is empty
- Admin dashboard UI for products and orders
- Reviews and wishlist features
