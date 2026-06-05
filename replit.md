# FixMate — فيكس ميت

منصة الخدمات المنزلية العربية: يربط FixMate العملاء بفنيين موثوقين في مصر والشرق الأوسط.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/fixmate run dev` — run the frontend (port 22933)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed demo data
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS (RTL Arabic)
- API: Express 5 + JWT auth (jsonwebtoken + bcryptjs)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Font: Tajawal (Google Fonts, Arabic-optimized)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- `lib/db/src/schema/` — Drizzle table definitions (users, categories, technicians, service_requests, quotes, reviews, messages)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/lib/auth-middleware.ts` — JWT requireAuth middleware
- `artifacts/fixmate/src/` — React frontend (Arabic RTL)
- `scripts/src/seed.ts` — database seed script

## Architecture decisions

- **Arabic-first RTL**: `<html lang="ar" dir="rtl">`, Tajawal font, all UI text in Arabic
- **JWT in localStorage**: token stored client-side, sent as `Authorization: Bearer` header; auth-middleware validates on protected routes
- **Contract-first**: OpenAPI spec → Orval codegen → typed React Query hooks + Zod schemas; no hand-written fetch calls
- **Technician as separate profile**: technicians table extends users (userId FK); customer and technician share the users table with role enum
- **Quotation system**: service requests can have multiple quotes; accepting one quote changes request status to `accepted` and records the technicianId

## Product

- **Homepage**: Arabic search hero, service categories grid, top-rated technicians, platform stats, FAQ
- **Category pages**: technician list with sort filters (rating, price, experience)
- **Technician profiles**: full profile with bio, portfolio, coverage areas, reviews
- **Service request flow**: customer submits request → technicians send quotes → customer compares & accepts → chat panel for negotiation
- **Dashboards**: customer dashboard (requests overview), technician dashboard (jobs/earnings), admin dashboard (user management, verification)
- **Real-time chat**: polling-based message list per service request

## Demo accounts (password: `password123`)

- Admin: `admin@fixmate.eg`
- Customer: `customer1@fixmate.eg`
- Technician: `tech1@fixmate.eg` (سباكة), `tech2@fixmate.eg` (كهرباء)

## Gotchas

- Google Fonts `@import url(...)` must be the VERY FIRST line of `index.css` before `@import "tailwindcss"`
- `bcryptjs` version `^3.0.3` is pinned in `artifacts/api-server/package.json` (not in pnpm workspace catalog)
- After any OpenAPI spec change, run `pnpm --filter @workspace/api-spec run codegen` before touching frontend or backend
- Routes use `mergeParams: true` for nested routers (`/requests/:requestId/quotes`)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
