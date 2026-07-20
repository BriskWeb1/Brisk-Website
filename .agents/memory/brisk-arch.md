---
name: Brisk architecture
description: Full-stack SaaS workspace — stack, auth, schema, design system, and codegen decisions
---

## Stack
- **Frontend**: React + Vite at `/` (`artifacts/brisk/`), wouter routing, Tailwind CSS v4, shadcn/ui, Lucide icons, Framer Motion
- **Backend**: Express 5 (`artifacts/api-server/`), Pino logging
- **DB**: PostgreSQL + Drizzle ORM (`lib/db/src/schema/`), schema already pushed
- **Auth**: Replit-managed Clerk — `@clerk/react` frontend, `@clerk/express` backend
- **API client**: OpenAPI → Orval codegen → `lib/api-client-react` (TanStack Query hooks)
- Do NOT hand-edit `lib/api-client-react/src/generated/api.ts` — codegen output

## Design System (current — premium monochrome, July 2026)
- **Aesthetic**: Apple × Linear × Stripe. Fully monochrome, no colorful gradients.
- **Page bg**: `#F7F7F7` (set by DashboardLayout)
- **Cards**: `bg-white rounded-2xl border border-[#E5E7EB]` + `box-shadow: 0 1px 3px rgba(0,0,0,0.05)`
- **Primary text**: `#111111`, secondary: `#6B7280`
- **Primary button**: `bg-[#111111] text-white rounded-xl` (black, not colored)
- **Framer Motion**: `whileHover={{ y: -2 }}` on cards; page entry `initial={{ opacity:0, y:8 }}`
- **Layout**: Floating glass sidebar (collapsible, 228px → 64px) + top search bar in main area
- **Sidebar**: `rgba(255,255,255,0.90)`, `backdrop-filter: blur(24px)`, `border-radius: 20px`, fixed position with 12px inset
- **No rose/red accents** — previous bento grid design with `#E11D48` was replaced

## Key files
- `artifacts/brisk/src/index.css` — CSS vars (monochrome tokens)
- `artifacts/brisk/src/components/layout/DashboardLayout.tsx` — floating glass sidebar + top bar
- `artifacts/brisk/src/pages/dashboard/DashboardHome.tsx` — stat cards + project/task/activity/revenue grid
- `artifacts/brisk/src/components/StatCard.tsx` — KPI card with Framer Motion hover
- `artifacts/brisk/src/components/StatusBadge.tsx` — color-coded status pill
- `artifacts/brisk/src/components/EmptyState.tsx` — empty state with icon/action

## Routes (all under /dashboard)
Home, Projects, ProjectDetail, Tasks, Calendar, Meetings, Finance, Invoices, Employees, Clients, Notes, Notifications, Billing, Settings

**Why:** User uploaded a premium design spec (Apple × Linear × Stripe aesthetic) requesting full monochrome redesign — previous rose-red bento grid was discarded.
