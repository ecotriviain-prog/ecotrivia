# 🌿 E-Garden

E-commerce store for garden accessories: planters, tools, seeds, watering, decor and lighting.

| App | Stack | Command | URL |
|---|---|---|---|
| Frontend | React 19 + Vite + styled-components | `yarn ui:dev` | http://localhost:3000 |
| Backend | NestJS 11 | `yarn backend:dev` | http://localhost:8080/api |
| Shared | TypeScript types/utils | `yarn shared:build` | — |

## Getting started

```bash
yarn install
cp apps/backend/.env.example apps/backend/.env   # first time only
yarn backend:dev    # terminal 1
yarn ui:dev         # terminal 2
# or both at once:
yarn dev
```

Vite proxies `/api/*` to the backend, so the frontend always calls relative `/api/...` URLs.

Seeded admin (dev only): `admin@egarden.local` / `Admin@123`.

> **Data is in memory** — products, carts, users and orders reset when the backend restarts.
> Each `*.service.ts` is the only place that touches data, so swapping in a database
> (Prisma / TypeORM + Postgres) only changes the services.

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

## Scripts

| Script | What it does |
|---|---|
| `yarn ui:dev` | Frontend dev server on :3000 |
| `yarn backend:dev` | Builds shared package, then Nest in watch mode on :8080 |
| `yarn dev` | Both together |
| `yarn build` | Production build of everything |
| `yarn typecheck` | Type-check all workspaces |
| `yarn test` | Backend unit tests (Jest) |

## Next steps

- Database (Prisma + Postgres) to replace in-memory stores
- Payment gateway (Razorpay / Stripe) — orders are created as `PENDING`
- Product images (S3/Cloudinary) — cards show a 🪴 placeholder when `imageUrl` is empty
- Admin dashboard UI for products and orders
- Reviews and wishlist features
