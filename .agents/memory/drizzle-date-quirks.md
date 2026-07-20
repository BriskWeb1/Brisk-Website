---
name: Drizzle date column quirks
description: How to handle date and numeric column type mismatches between Zod-parsed values and Drizzle inserts
---

## Rule
Drizzle's `date()` columns expect a **string** (`YYYY-MM-DD`), not a `Date` object.
Drizzle's `numeric()` columns expect a **string**, not a `number`.

Orval-generated Zod schemas parse `format: date` fields as `Date` objects and numeric fields as `number`. These types conflict with Drizzle's column expectations.

## How to apply
Use `toDateStr()` from `artifacts/api-server/src/lib/dateUtils.ts` for all `date` column inserts/updates:
```ts
dueDate: toDateStr(parsed.data.dueDate)   // Date | undefined → string | undefined
```
For `date` columns that are non-nullable (e.g. `issuedDate`, transaction `date`), use `toDateStr(...)!` on inserts.
For update `.set()`, use `toDateStr(...) ?? undefined` to avoid passing `null` to non-nullable columns.

For `numeric` columns (`amount` in transactions/invoices), cast to string:
```ts
amount: String(parsed.data.amount)          // on insert
amount: parsed.data.amount != null ? String(parsed.data.amount) : undefined  // on update
```

**Why:** Drizzle infers the insert/update type from the column definition. `date` maps to `string` in Drizzle's type system. Orval's zod output treats `format: date` as `Date` (zod coercion). Numeric columns always expect string because Postgres NUMERIC avoids float precision loss.
