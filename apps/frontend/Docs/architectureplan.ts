/**
 * =====================================================================================
 *  ECOTRIVIA — ARCHITECTURE PLAN
 * =====================================================================================
 *  Last updated: 2026-12-02
 *
 *  Strategy: build and launch on FREE tiers, then move the backend + database to AWS
 *  once the product is built. Every piece is chosen so the move is a config change,
 *  not a rewrite.
 *
 * -------------------------------------------------------------------------------------
 *  1. STACK OVERVIEW
 * -------------------------------------------------------------------------------------
 *
 *  | Layer          | Phase A — now (free)            | Phase B — after build (AWS)      |
 *  |----------------|---------------------------------|----------------------------------|
 *  | Frontend       | Cloudflare Pages                | AWS S3 + CloudFront (*)          |
 *  | Backend API    | Render (Docker, free instance)  | AWS EC2 (same Docker image)      |
 *  | Database       | Neon Postgres (free, Singapore) | AWS RDS Postgres                 |
 *  | Auth / login   | Clerk                           | Clerk (no change)                |
 *  | Image storage  | Backblaze B2                    | Backblaze B2 (no change)         |
 *  | CDN / DNS      | Cloudflare (free)               | Cloudflare (no change)           |
 *
 *  (*) Option to consider at migration time: keep the frontend on Cloudflare Pages —
 *      it is free, fast in India and needs no extra setup. Decide during Phase B.
 *
 *  Request flow:
 *
 *    Browser ──► Cloudflare Pages (React app)
 *       │
 *       ├──► Clerk (sign-in UI, session)            → returns a session token (JWT)
 *       │
 *       ├──► Render / EC2 (NestJS API, /api/*)      → verifies Clerk token
 *       │        ├──► Neon / RDS (Postgres via Prisma)
 *       │        └──► Backblaze B2 (uploads product images)
 *       │
 *       └──► cdn.<domain> (Cloudflare) ──► Backblaze B2   (serves images, cached)
 *
 * -------------------------------------------------------------------------------------
 *  2. GROUND RULES (keep the AWS move painless)
 * -------------------------------------------------------------------------------------
 *
 *  - All config comes from environment variables. Nothing hard-coded per host.
 *  - Database access only through Prisma; schema changes only through Prisma migrations.
 *  - The backend writes NOTHING to local disk (Render free has no persistent disk).
 *    Files go to B2, data goes to Postgres.
 *  - The backend ships as a Docker image: Render runs it now, EC2 runs it later.
 *  - Store image KEYS in the database (e.g. "products/abc/123-card.webp"),
 *    never full URLs — the CDN base URL comes from CDN_URL.
 *  - Render and Neon in the SAME region (Singapore) to keep DB latency low.
 *
 * -------------------------------------------------------------------------------------
 *  3. ROADMAP
 * -------------------------------------------------------------------------------------
 *
 *  [x] Phase 0 — Monorepo scaffold, NestJS API, React app, Botanical Living design system
 *  [x] Phase 1 — Database: Prisma + Neon — tables in `ingestdb`, read views in `semantic`
 *  [ ] Phase 2 — Auth: Clerk (replace custom JWT login)          → see section 4
 *  [ ] Phase 3 — Images: Backblaze B2 + Cloudflare CDN           → see section 5
 *  [ ] Phase 4 — Deploy free stack: Render + Cloudflare Pages    → see section 6
 *  [ ] Phase 5 — Payments (Razorpay), admin dashboard UI, UI from Stitch designs
 *  [ ] Phase 6 — Migrate backend + DB to AWS (EC2 + RDS)         → see section 7
 *
 *  Phase 1 steps — Prisma + Neon
 *   1. Create a Neon project, region: AWS ap-southeast-1 (Singapore). Database "ecotrivia".
 *   2. Copy the POOLED connection string → DATABASE_URL, the DIRECT one → DIRECT_URL
 *      (in apps/backend/.env — never commit it).
 *   3. Add Prisma to the backend; model: User, Category, Product, ProductImage,
 *      Cart, CartItem, Order, OrderItem.
 *   4. `prisma migrate dev` locally → `prisma migrate deploy` on Render at start-up.
 *   5. Seed categories + sample products with a Prisma seed script.
 *   6. Swap each *.service.ts from in-memory Maps to PrismaService. Controllers unchanged.
 *
 * -------------------------------------------------------------------------------------
 *  4. CLERK — LOGIN / AUTH
 * -------------------------------------------------------------------------------------
 *
 *  Why: hosted sign-in/sign-up UI, Google login, email verification, password reset,
 *  sessions and security handled for us. Free tier covers a small store comfortably
 *  (check current MAU limit on clerk.com/pricing).
 *
 *  What it replaces in our code:
 *   - Backend: AuthModule register/login, bcryptjs, @nestjs/jwt, passwordHash on users.
 *   - Frontend: LoginPage / RegisterPage forms, AuthContext, token in localStorage.
 *   - Kept: guest checkout (orders without login), the ADMIN role, JwtAuthGuard name/usage
 *     (its internals switch to Clerk verification, so controllers don't change).
 *
 *  Step 1 — Clerk dashboard
 *   1. Create an application at dashboard.clerk.com → "EcoTrivia".
 *   2. Enable sign-in methods: Email + Google.
 *   3. Copy keys from "API Keys":
 *        Publishable key (pk_test_…)  → frontend
 *        Secret key      (sk_test_…)  → backend only, never in the frontend
 *   4. Sessions → Customize session token, add:
 *        { "role": "{{user.public_metadata.role}}" }
 *      so the backend can read the role straight from the token.
 *   5. Make yourself admin: Users → (you) → Metadata → Public: { "role": "ADMIN" }.
 *
 *  Step 2 — Frontend (apps/frontend)
 *   1. Install the Clerk React SDK (check docs for the current package name;
 *      currently `@clerk/clerk-react`).
 *   2. .env:  VITE_CLERK_PUBLISHABLE_KEY=pk_test_…
 *   3. main.tsx / app.tsx: wrap the app in <ClerkProvider publishableKey={…}>.
 *   4. Routes /login and /register render Clerk's <SignIn /> and <SignUp />,
 *      wrapped in our AuthLayout and styled with Clerk `appearance` using theme tokens
 *      (primary #234B35, Plus Jakarta Sans, square buttons).
 *   5. Header: <SignedOut> → "Sign in" icon button; <SignedIn> → <UserButton />.
 *   6. ProtectedRoute: use Clerk's `useAuth().isSignedIn` instead of AuthContext.
 *   7. services/http.ts: get the token with `await getToken()` from useAuth and send
 *      `Authorization: Bearer <token>` (replace the localStorage token).
 *   8. Delete AuthContext + auth.api.ts once everything uses Clerk.
 *
 *  Step 3 — Backend (apps/backend)
 *   1. Install `@clerk/backend`.
 *   2. .env:  CLERK_SECRET_KEY=sk_test_…
 *             CLERK_AUTHORIZED_PARTIES=http://localhost:3000,https://<your-domain>
 *   3. JwtAuthGuard: verify the Bearer token with Clerk's `verifyToken`
 *      (secretKey + authorizedParties). Put { sub: clerkUserId, role } on req.user.
 *   4. OptionalJwtAuthGuard: same, but never throws (guest checkout).
 *   5. RolesGuard: unchanged — reads req.user.role (from the session-token claim).
 *   6. Users table: `clerkId` (unique), email, name, role. On the first authenticated
 *      request, upsert the user by clerkId ("lazy sync").
 *   7. Optional webhook (keeps email/name in sync, handles deletes):
 *        Clerk dashboard → Webhooks → endpoint https://<api>/api/webhooks/clerk
 *        events: user.created, user.updated, user.deleted
 *        .env: CLERK_WEBHOOK_SIGNING_SECRET=whsec_…
 *        Verify the signature before trusting the payload.
 *   8. Remove: /auth/register, /auth/login, bcryptjs, @nestjs/jwt, JWT_SECRET.
 *      Keep GET /auth/me (returns our DB user for the Clerk user).
 *
 *  Step 4 — Production
 *   1. Create a Clerk PRODUCTION instance (keys become pk_live_ / sk_live_).
 *   2. It needs your own domain: add the DNS records Clerk lists in Cloudflare
 *      (set them to "DNS only", not proxied).
 *   3. Google login in production needs your own Google OAuth client ID/secret.
 *   4. Update env vars on Cloudflare Pages (frontend) and Render (backend).
 *
 *  Env summary
 *   Frontend: VITE_CLERK_PUBLISHABLE_KEY
 *   Backend:  CLERK_SECRET_KEY, CLERK_AUTHORIZED_PARTIES, CLERK_WEBHOOK_SIGNING_SECRET (optional)
 *
 * -------------------------------------------------------------------------------------
 *  5. BACKBLAZE B2 — PRODUCT IMAGES (+ Cloudflare CDN)
 * -------------------------------------------------------------------------------------
 *
 *  Why: 10 GB free storage (we need ~150 MB), S3-compatible API (no lock-in),
 *  free egress through Cloudflare. B2 does NOT resize images — we resize on upload.
 *
 *  Step 1 — Backblaze account
 *   1. Sign up at backblaze.com → B2 Cloud Storage.
 *   2. Create bucket: name "ecotrivia-images" (globally unique — add a suffix if taken),
 *      Files: PUBLIC (images are public product photos), encryption: on.
 *   3. Note the bucket's S3 endpoint, e.g. s3.us-west-004.backblazeb2.com
 *      → region is the middle part: us-west-004.
 *   4. Application Keys → Add key: restricted to ONLY this bucket, Read + Write.
 *      Save keyID + applicationKey immediately (the key is shown once).
 *
 *  Step 2 — Cloudflare CDN in front of B2
 *   1. Domain on Cloudflare (free plan).
 *   2. DNS: CNAME  cdn  →  f004.backblazeb2.com  (use the host shown in the bucket's
 *      "Friendly URL"), Proxy: ON (orange cloud).
 *   3. Rules → Transform rule (URL rewrite): requests to cdn.<domain>/<path> are
 *      rewritten to /file/<bucket-name>/<path>, so public URLs stay clean.
 *   4. Rules → Cache rule for cdn.<domain>: cache everything, edge TTL 1 month.
 *   5. Result: https://cdn.<domain>/products/<id>/<file>.webp
 *
 *  Step 3 — Backend upload flow (apps/backend)
 *   1. Install: @aws-sdk/client-s3 (talks to B2's S3 API), sharp (resizing),
 *      and use Nest's FileInterceptor (multer, memory storage — no disk).
 *   2. .env:
 *        B2_KEY_ID=…
 *        B2_APPLICATION_KEY=…
 *        B2_BUCKET=ecotrivia-images
 *        B2_ENDPOINT=https://s3.us-west-004.backblazeb2.com
 *        B2_REGION=us-west-004
 *        CDN_URL=https://cdn.<domain>
 *   3. New feature module `storage/` with StorageService (put/delete object).
 *   4. Endpoint (ADMIN only):  POST /api/products/:id/images   (multipart, field "file")
 *        a. Validate: jpeg/png/webp only, max 5 MB.
 *        b. sharp → two WebP versions: "card" 400px, "full" 1200px (strip metadata).
 *        c. Upload with key products/<productId>/<uuid>-card.webp (and -full.webp),
 *           header Cache-Control: public, max-age=31536000, immutable
 *           (safe because every upload gets a new uuid).
 *        d. Save the keys in ProductImage (productId, cardKey, fullKey, sortOrder).
 *   5. DELETE /api/products/:id/images/:imageId → delete both objects from B2 + DB row.
 *   6. API responses return full URLs: `${CDN_URL}/${key}` (built in one helper).
 *
 *  Step 4 — Frontend
 *   1. ProductCard uses the "card" URL, ProductDetailsPage the "full" URL.
 *   2. Admin dashboard (Phase 5): file input → POST to the upload endpoint with the
 *      Clerk token; show previews; reorder; delete.
 *   3. Keep the sprout placeholder when a product has no image.
 *
 *  Notes
 *   - Uploads go through our backend, so the bucket needs NO browser CORS rules.
 *   - The same B2 bucket is used in Phase B — nothing changes on the AWS move.
 *
 * -------------------------------------------------------------------------------------
 *  6. DEPLOY THE FREE STACK (Phase 4)
 * -------------------------------------------------------------------------------------
 *
 *  Backend on Render
 *   1. Add apps/backend/Dockerfile (multi-stage: build shared-utility + backend → node dist/main).
 *   2. Render → New Web Service → from GitHub repo, Docker, region Singapore, free instance.
 *   3. Env vars: PORT, FRONTEND_URL, DATABASE_URL, DIRECT_URL, CLERK_*, B2_*, CDN_URL.
 *   4. Health check path: /api/health.
 *   5. Start command runs `prisma migrate deploy` then the app.
 *   Known limit: the free instance sleeps after ~15 min idle (first request ~30–60 s).
 *   Fine for building/demo; upgrade before real customers / payment webhooks.
 *
 *  Frontend on Cloudflare Pages
 *   1. Pages → connect GitHub repo. Build: `yarn install && yarn workspace @ecotrivia/frontend build`,
 *      output: apps/frontend/dist.
 *   2. Env: VITE_API_URL=https://<render-api>/api, VITE_CLERK_PUBLISHABLE_KEY.
 *   3. http.ts uses VITE_API_URL (falls back to "/api" for local dev with the Vite proxy).
 *   4. SPA routing: Pages serves index.html for unknown routes when no 404.html exists.
 *   5. Custom domain: shop at <domain>, images at cdn.<domain>, API later at api.<domain>.
 *
 * -------------------------------------------------------------------------------------
 *  7. MIGRATION TO AWS (Phase 6)
 * -------------------------------------------------------------------------------------
 *
 *   1. RDS Postgres (same major version as Neon), region ap-south-1 (Mumbai)
 *      or ap-southeast-1; private subnet; automated backups on.
 *   2. Data: pg_dump from Neon → pg_restore into RDS (short maintenance window),
 *      then `prisma migrate deploy` to confirm the schema is in sync.
 *   3. EC2: run the SAME Docker image; Nginx + Let's Encrypt (or an ALB) for HTTPS;
 *      security group lets only EC2 reach RDS.
 *   4. Env vars: change DATABASE_URL (and DIRECT_URL) only — Clerk, B2, CDN unchanged.
 *   5. DNS in Cloudflare: point api.<domain> to the new server; update VITE_API_URL
 *      and CLERK_AUTHORIZED_PARTIES if the domain changes.
 *   6. Frontend: S3 + CloudFront (or stay on Cloudflare Pages — decide here).
 *   7. Keep Render + Neon running read-only for a few days as a rollback path.
 *
 *  Cost check before migrating: EC2 + RDS + public IP ≈ $25–35/month after free credits.
 *  Compare with Render paid + Neon paid at that time.
 *
 * -------------------------------------------------------------------------------------
 *  8. ENVIRONMENT VARIABLES — FULL LIST
 * -------------------------------------------------------------------------------------
 *
 *  Backend (apps/backend/.env)
 *   PORT, FRONTEND_URL
 *   DATABASE_URL, DIRECT_URL
 *   CLERK_SECRET_KEY, CLERK_AUTHORIZED_PARTIES, CLERK_WEBHOOK_SIGNING_SECRET
 *   B2_KEY_ID, B2_APPLICATION_KEY, B2_BUCKET, B2_ENDPOINT, B2_REGION, CDN_URL
 *
 *  Frontend (apps/frontend/.env)
 *   VITE_API_URL, VITE_CLERK_PUBLISHABLE_KEY
 *
 *  Secrets never go in git, chat or the frontend bundle. Only VITE_* values are public.
 * =====================================================================================
 */

export {};
