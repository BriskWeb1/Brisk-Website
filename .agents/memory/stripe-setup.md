---
name: Stripe integration setup
description: How Stripe is wired in Brisk — connector field names, runMigrations quirk, billing routes
---

## Connector API field names
The Replit connector API returns `settings.secret` (not `settings.secret_key`) and `settings.publishable` (not `settings.publishable_key`).
Path: `data.items[0].settings.secret` for the secret key.
URL: `https://${REPLIT_CONNECTORS_HOSTNAME}/api/v2/connection?include_secrets=true&connector_names=stripe`
Header: `X_REPLIT_TOKEN: "repl " + REPL_IDENTITY` (or `"depl " + WEB_REPL_RENEWAL`)

**Why:** The official skill template uses `secret_key` which is wrong for this connector. Discovered via CodeExecution debug probe.

## runMigrations quirk
Call `runMigrations({ databaseUrl })` WITHOUT the `schema` param (it ignores it anyway, hardcodes "stripe").
The `stripe.accounts` table is only created when migrations actually run — run it manually from shell first if tables are missing:
`node -e "const { runMigrations } = require('.../stripe-replit-sync/dist/index.js'); runMigrations({ databaseUrl }).then(...)"`

**Why:** The `schema` param is ignored and migrations may not run on first startup if the stripe schema already partially exists.

## Products seeded
Run: `pnpm --filter @workspace/scripts exec tsx src/seed-products.ts`
Products created: "Brisk Starter" (monthly $12 / yearly $108) and "Brisk Professional" (monthly $29 / yearly $288).
Webhooks sync them to `stripe.products` and `stripe.prices` tables automatically.

## Billing routes
POST `/api/billing/checkout` — creates Stripe checkout session, returns `{ url }`
POST `/api/billing/portal` — creates billing portal session for existing subscribers
GET `/api/billing/prices` — lists products with prices from stripe schema

## Dark mode + ThemeContext
`src/lib/theme.tsx` — ThemeProvider + useTheme hook. Toggles `dark` class on `<html>`, persists to localStorage under key `brisk-theme`.
App.tsx wraps everything in `<ThemeProvider>`. Settings Appearance tab wires the Switch to `toggleTheme()`.

## Profile schema
Profiles table has `stripe_customer_id` and `stripe_subscription_id` columns (added via drizzle push).
Plan gate uses `profile.plan` field (values: "starter" | "professional").
