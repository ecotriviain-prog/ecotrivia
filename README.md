# 🌿 EcoTrivia

E-commerce garden store: plants, seeds, pots, plant care, gifting and garden decor.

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
yarn db:seed        # first time only — categories, announcements, header menu (no sample products)
yarn backend:dev    # terminal 1
yarn ui:dev         # terminal 2
# or both at once:
yarn dev
```

Vite proxies `/api/*` to the backend, so the frontend always calls relative `/api/...` URLs.

**Sign-in (Clerk)**

Sign-in is handled by [Clerk](https://clerk.com) behind our own modals. Keys live in the gitignored
`.env` files: `CLERK_SECRET_KEY` in `apps/backend/.env`, `VITE_CLERK_PUBLISHABLE_KEY` in `apps/frontend/.env`.

- **Customers**: the sign-in / create-account modal (header person icon, or `/login`, `/register`).
  - Sign in with email + password, or "Email me a code".
  - Sign-up asks for name, email, Indian mobile number and password, then a 6-digit code Clerk emails.
  - "Continue with Google" goes through Clerk and returns to `/sso-callback`.
- **Admin**: `/admin/login` (a modal). Only emails listed in `ADMIN_EMAILS` (`apps/backend/.env`) get in:
  - Enter the email. The API refuses any other address.
  - Clerk emails a code; enter it to sign in.
  - The API grants the ADMIN role from the verified email on every request, so removing an email from
    `ADMIN_EMAILS` revokes access straight away.
- **How the API knows who you are**:
  - The browser sends the Clerk session token as `Authorization: Bearer …`, and `AuthGuard` verifies it.
  - On a user's first request, a row is created in `ingestdb.users`, linked by `clerk_user_id`. Carts and
    orders point at that row; the phone number entered at sign-up is copied from Clerk.
- **Clerk dashboard settings this app expects**:
  - Email + password sign-in on, and email code on.
  - Username **off**.
  - Google on.

## Database — Postgres (Neon) via Prisma

The schema lives in [apps/backend/prisma/schema.prisma](apps/backend/prisma/schema.prisma) and is split across two Postgres schemas:

| Schema | Holds | Written by | Used for |
|---|---|---|---|
| `ingestdb` | **Tables** — `users`, `categories` (with subcategories), `products`, `product_variants`, `product_images`, `product_highlights`, `carts`, `cart_items`, `orders`, `order_items`, `order_events`, `coupons`, `store_settings`, `size_guides`, `announcements`, `menu_items`, `media_assets`, `hero_slides` | The API (every insert/update/delete) | Source of truth |
| `semantic` | **Views** over `ingestdb` — `product_catalog`, `product_details`, `category_summary`, `cart_lines`, `order_summary`, `daily_sales`, `product_sales`, `live_hero_slides` | Nobody (read-only) | Storefront reads + reporting |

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
      common/                    # guards (Clerk auth, roles), decorators, filters, interfaces
      middlewares/               # request logger
      mail/                      # MailService (logs for now; plug a provider in later)
      features/
        auth/                    # Clerk token → our user (me, sync, admin prepare)
        users/                   # profile, admin user list
        categories/              # category catalogue + seed
        products/                # store listing/detail/related + admin CRUD (variants, photos, status)
        cart/                    # guest cart keyed by id stored in localStorage
        orders/                  # checkout from cart, my orders, admin orders
        coupons/                 # discount codes: apply at checkout + admin CRUD
        settings/                # store settings (offers shoppers see; all off by default)
        size-guides/             # shared size charts picked on products
  frontend/src/
    main.tsx
    app/
      app.tsx                    # providers + router
      home/                      # hero, categories, featured products, why-us, newsletter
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

Sections done:
- **Products** (`/admin/products`, desktop only): everything the store sells.
  - List with photo, price, stock and status; filter by status, category (incl. subcategories) and low/out of stock; search by name, slug or SKU.
  - Full-page add/edit form: name, description, up to 8 square photos (drag to reorder, first = main, second = hover photo on cards, alt text each), options and prices (up to 3 options such as Size × Planter × Colour, colour options shown as swatches; one row per combination with its own price, stock, SKU and photo, a "fill in for all / one value" helper, and combinations that aren't sold can be removed), extra spec rows, category, badge (Bestseller / New), "feature on the home page", search words, web address.
  - Options: a product can come in options (Small / Medium / Large, pack sizes…), each with its own price, original price, stock and SKU. A simple product has one hidden "Default" option.
  - Status: Draft (admins only), On the store, Archived. A product needs a photo and a price before it can go on the store. An ordered product can be archived but never deleted.
  - Photos use the same B2 pipeline as banners (1 : 1, best 1200 × 1200, stored at 1200/800/400 px). Removed or unsaved photos are deleted from B2.
  - **Orders** (`/admin/orders`, first in the admin menu): newest first, counts per status, search by order number, name, email or phone. An order's page shows items and totals, customer and address, payment method, and its history (who changed what, when, with notes). Next steps follow fixed rules (New → Paid / Shipped / Cancelled, Paid → Shipped / Cancelled, Shipped → Delivered); cash-on-delivery orders can ship before they are paid. Shipping records courier and tracking number, which the shopper sees on their account page; cancelling puts the stock back. A private note is for admins only.
  - **Coupons** (`/admin/coupons`): codes for % off (whole number, up to 90%) or ₹ off the items, with an optional minimum order and last valid day (India time, inclusive). The list starts empty. A code never touches delivery: free delivery is judged on the items before the discount. Shoppers apply a code in the checkout summary; it is checked again when the order is placed, and the order keeps the code and the discount (shown on the thank-you page, in the email and on the admin order). Each code shows how many orders used it (cancelled ones not counted). A used code can be switched off or edited but not renamed or deleted. Applying a code is limited to 10 tries a minute per IP (the API trusts one proxy hop for the shopper's IP).
  - **Store settings** (`/admin/settings`): what the store promises shoppers, kept in a one-row `store_settings` table. Promises start **off**; turn one on only when the team will keep it for every order. One Save for the page, checked by the same rules in the form and the API (`settingsProblems` in shared-utility); shows who changed it last. Nothing on the store hard-codes these.
    - **Delivery charges**: the fee (₹, 0 = always free) and an optional free-delivery amount (starting values ₹79 below ₹999, as the store charged before). Used for cart and order totals, the cart's free-delivery progress bar, the product page, the home page and the footer.
    - **Delivery estimate**: dispatch within N working days, a cut-off hour (India time), the days you dispatch, and up to two PIN zones (e.g. "Your city" = 560, 561; "Nearby" = 56, 57; the longest matching PIN beginning wins) plus the rest of India, each with fewest–most days after dispatch. When on, checkout shows "Estimated delivery Tue, 8 Dec – Wed, 9 Dec" from the address PIN (windows ending on a Sunday move to Monday) and the home page shows the dispatch time. The admin page has a "Try a PIN code" preview.
    - **Returns** (days of delivery) and **Healthy plant guarantee** (days to report damage; plant pages only): shown on product pages and the home page while on.
    - **Gift notes**: when on, checkout shows "This order is a gift" with a message of up to 250 characters (line breaks kept). The order keeps the message; gift orders get a "Gift" tag in the admin orders list and the message at the top of the order page. While off, the option is hidden and the API refuses a message; messages already on orders stay.
  - **Size guides** (`/admin/size-guides`): shared charts made once (e.g. "Plant sizes": Size, Plant height, Pot width…, up to 6 columns and 15 rows, plus a how-to-measure note) and picked on each product under "Options, price and stock". The product page shows a "Size guide" link above the options that opens the chart (a bottom sheet on phones; wide charts scroll sideways inside, the first column stays put), with the chosen size's row highlighted when the first column matches the Size option's values. Editing a chart updates every product using it; a chart in use can't be deleted.
  - **Bundles** (products of the Bundle type): "What's included" is picked from real products by searching the shop, each with an optional specific option (e.g. Large) and a quantity. The product page lists them with photo and link (items not on the store show without a link) and, when every item is on the store and the bundle costs less, "Worth ₹X bought separately · you save ₹Y". The bundle keeps its own price and stock. Bundles can't include bundles, and a product can't be deleted while a bundle includes it.
  - **Product types** (fixed in code, `packages/shared-utility/src/lib/types/product-type.ts`): Plant, Seeds, Pot / Planter, Soil & care, Tool, Decor, Bundle. Each category can set a type; subcategories follow their parent unless they set their own, and a category without one (e.g. Gifting) lets each product choose. The admin picks the category first, and the form then asks for that type's details (e.g. light/water/pet friendly for plants; germination, sprouting days and sowing steps for seeds; material, size and drainage for pots), plus a tagline, reasons to buy, label information (net quantity, origin, manufacturer) and an FAQ. The API checks every detail against the type and refuses a type that doesn't match the category; a category's type can't change while products below it would end up with the wrong one.
  - Store: cards show "from ₹" for options at different prices, badges, sale %, sold out, and the second photo on hover. Cards add simple products straight to the cart; products with options open their page. The product page has a swipeable gallery (thumbnails on larger screens), breadcrumbs, a picker per option (pills, or colour circles; combinations that are sold out or not made are marked, and choosing one keeps the other choices where possible), the chosen variant's photo brought to the front, `?variant=` in the address so a link opens that exact choice, quick-fact tiles, then folding sections: About (with reasons to buy), the type's guides (e.g. Sowing, Care guide), Specifications and Questions, followed by related products. Star ratings are not shown until real reviews exist.
  - Carts hold product options (`variant_id`). Orders keep a snapshot of name, option, SKU, price and photo, and take stock from the chosen option.
- **Announcements**: the scrolling bar above the header. Add, edit, schedule, switch off, reorder.
- **Header menu** (`/admin/menu`): the menu bar under the search box.
  - On desktop, each item can open a dropdown; on phones and tablets the same menu sits in a ☰ drawer.
  - Three levels: menu-bar item → dropdown entry → sub-link. Sub-links open in a side list (Plants › Shop by Location › Balcony); an entry with no link is a heading, and turns the dropdown into columns.
  - The default menu follows ugaoo.com's order: ⚡ Clearance Sale (`/shop?sale=1`), Plants, Seeds, Pots, Plant Care, Gifting, Corporate Gifts. Garden Services, Blog, Offers, Locate Store and the plant-doctor consultation are saved hidden until their pages exist.
  - A link goes to a category or any page/URL. Items can be highlighted, hidden or reordered.
- **Hero banners** (`/admin/hero-slides`): the sliding banners at the top of the home page.
  - Each banner has a desktop image (3 : 1, best 1920 × 640) and a phone image (4 : 5, best 1080 × 1350); the text is part of the images.
  - Uploads are checked (real JPG/PNG/WebP, ≤ 10 MB, minimum size), trimmed from the centre to shape, and stored in Backblaze B2 as three WebP sizes each. The browser downloads only the size it needs.
  - Banners can link anywhere, be scheduled, switched off and reordered. Replacing or deleting a banner deletes its old files; uploads from a cancelled form are deleted too.
  - With no live banner, the home page shows the standard welcome section.
- **Categories** (`/admin/categories`): up to three levels (Plant Care › Garden Decor & Accessories › Pebbles).
  - The starting tree lives in `apps/backend/prisma/catalog.ts` (used by `yarn db:seed`).
  - Hiding a category removes it, and everything inside it, from the store and menu but keeps its products.
  - A category's shop page also lists the products of every category inside it.

## API overview

| Method | Path | Auth |
|---|---|---|
| GET | `/api/health` | — |
| POST | `/api/auth/admin/prepare` (allow-listed admin email only) | — |
| GET | `/api/auth/me`, POST `/api/auth/sync` | user |
| PATCH | `/api/users/me` (name, phone) | user |
| GET | `/api/hero-slides` (live banners, from `semantic.live_hero_slides`) | — |
| GET, POST, PUT `order`, PATCH/DELETE `:id` | `/api/admin/hero-slides` | admin |
| POST (multipart `file` + `kind`), DELETE `:id` | `/api/admin/media` (upload / discard an image) | admin |
| GET | `/api/media/<key>` (image from the private B2 bucket, cached for a year) | — |
| GET | `/api/categories`, `/api/categories/:slug` (active only, from `semantic.category_summary`) | — |
| GET, POST | `/api/admin/categories` | admin |
| PATCH, DELETE | `/api/admin/categories/:id` | admin |
| PUT | `/api/admin/categories/order` (body `{ parentId, ids }`) | admin |
| GET | `/api/menu` (tree, from `semantic.nav_menu`) | — |
| GET, POST | `/api/admin/menu` | admin |
| PATCH, DELETE | `/api/admin/menu/:id` | admin |
| PUT | `/api/admin/menu/order` (body `{ parentId, ids }`) | admin |
| GET | `/api/products?category=&search=&sale=1&minPrice=&maxPrice=&sort=&page=&pageSize=` | — |
| GET | `/api/products/featured`, `/api/products/:slug`, `/api/products/:slug/related` (on-store products only) | — |
| GET, POST | `/api/admin/products?search=&categoryId=&status=&lowStock=1&page=` | admin |
| GET, PUT, DELETE | `/api/admin/products/:id` (PUT = full save; DELETE refused once ordered) | admin |
| PATCH | `/api/admin/products/:id/status` | admin |
| POST | `/api/cart` | — |
| GET | `/api/cart/:cartId` | — |
| POST | `/api/cart/:cartId/items` | — |
| PATCH/DELETE | `/api/cart/:cartId/items/:variantId` (body of POST: `{ variantId, quantity }`) | — |
| POST | `/api/orders` | optional |
| GET | `/api/orders/me` | user |
| GET | `/api/orders/:id` | optional |
| GET | `/api/admin/orders?status=&search=&page=` | admin |
| GET | `/api/admin/orders/:id` | admin |
| PATCH | `/api/admin/orders/:id/status`, `/api/admin/orders/:id/note` | admin |
| POST | `/api/coupons/apply` (body `{ code, cartId }`; 10 tries a minute per IP) | — |
| GET, POST | `/api/admin/coupons` | admin |
| GET | `/api/settings` (delivery charges + only the promises that are on) | — |
| GET, POST | `/api/admin/size-guides` | admin |
| PUT, DELETE | `/api/admin/size-guides/:id` (DELETE refused while products use it) | admin |
| GET, PUT | `/api/admin/settings` | admin |
| PUT, DELETE | `/api/admin/coupons/:id` (DELETE refused once used) | admin |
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
| `yarn db:seed` | Insert categories, announcements and menu (insert-only, safe to re-run) |
| `yarn db:studio` | Browse the database in Prisma Studio |

## Next steps

- Payment gateway (Razorpay / Stripe) — orders are created as `PENDING`
- Reviews (stars return on cards once real reviews exist) and wishlist
