---
name: Brisk architecture
description: Stack, auth, DB, and codegen decisions for the Brisk SaaS workspace product
---

## Stack
- Frontend: React + Vite artifact at `/` (dir: `artifacts/brisk`)
- Backend: Express API server (dir: `artifacts/api-server`) on port from `PORT` env
- DB: PostgreSQL via Drizzle ORM (`lib/db`)
- Auth: Replit-managed Clerk (whitelabel, `@clerk/react` + `@clerk/express`)
- API contract: OpenAPI spec at `lib/api-spec/openapi.yaml`, codegen via Orval

## Auth wiring
- Clerk proxy middleware mounted at `CLERK_PROXY_PATH` before body parsers in `app.ts`
- `publishableKeyFromHost` (from `@clerk/shared/keys`) used server-side for multi-domain support
- `publishableKeyFromHost` (from `@clerk/react/internal`) used client-side in `App.tsx`
- `clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL` — empty string in dev is intentional, do not guard it
- All dashboard routes protected by `requireAuth` middleware in `artifacts/api-server/src/middlewares/auth.ts`
- All DB queries scoped by `userId` (Clerk user ID string)

## Codegen
- `format: email` removed from OpenAPI spec — Orval + zod v3 generates `zod.email()` which doesn't exist
- Run codegen: `pnpm --filter @workspace/api-client-react run generate && pnpm --filter @workspace/api-zod run generate`
- After lib schema changes: `pnpm run typecheck:libs` to rebuild declarations before typechecking apps

## Brand
- Logo: `/public/logo.png` (uploaded PNG of bold "B" lettermark, black on white)
- Palette: #FFFFFF bg, #111111 text, #666666 secondary, #EAEAEA borders, #FAFAFA cards
- Font: Inter (400/500/600/700)

**Why:** Replit-managed Clerk requires exact proxy middleware ordering and `publishableKeyFromHost` rather than a hardcoded key string.
