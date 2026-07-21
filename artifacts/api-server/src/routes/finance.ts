import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, transactionsTable, invoicesTable, clientsTable } from "@workspace/db";
import {
  CreateTransactionBody,
  UpdateTransactionBody,
  ListTransactionsQueryParams,
  UpdateTransactionParams,
  DeleteTransactionParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { toDateStr } from "../lib/dateUtils";
import { asyncHandler } from "../lib/asyncHandler";

const router: IRouter = Router();

// Finance summary
router.get("/finance/summary", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;

  const income = await db
    .select({ total: sql<number>`coalesce(sum(amount::numeric), 0)::float` })
    .from(transactionsTable)
    .where(and(eq(transactionsTable.userId, userId), eq(transactionsTable.type, "income")));

  const expenses = await db
    .select({ total: sql<number>`coalesce(sum(amount::numeric), 0)::float` })
    .from(transactionsTable)
    .where(and(eq(transactionsTable.userId, userId), eq(transactionsTable.type, "expense")));

  const pendingInvoices = await db
    .select({
      count: sql<number>`count(*)::int`,
      total: sql<number>`coalesce(sum(amount::numeric), 0)::float`,
    })
    .from(invoicesTable)
    .where(and(eq(invoicesTable.userId, userId), eq(invoicesTable.status, "sent")));

  // Monthly income (last 6 months)
  const monthlyIncome = await db
    .select({
      month: sql<string>`to_char(date::date, 'Mon YYYY')`,
      amount: sql<number>`coalesce(sum(amount::numeric), 0)::float`,
    })
    .from(transactionsTable)
    .where(and(
      eq(transactionsTable.userId, userId),
      eq(transactionsTable.type, "income"),
      sql`date::date >= now() - interval '6 months'`
    ))
    .groupBy(sql`to_char(date::date, 'Mon YYYY'), date_trunc('month', date::date)`)
    .orderBy(sql`date_trunc('month', date::date)`);

  const monthlyExpenses = await db
    .select({
      month: sql<string>`to_char(date::date, 'Mon YYYY')`,
      amount: sql<number>`coalesce(sum(amount::numeric), 0)::float`,
    })
    .from(transactionsTable)
    .where(and(
      eq(transactionsTable.userId, userId),
      eq(transactionsTable.type, "expense"),
      sql`date::date >= now() - interval '6 months'`
    ))
    .groupBy(sql`to_char(date::date, 'Mon YYYY'), date_trunc('month', date::date)`)
    .orderBy(sql`date_trunc('month', date::date)`);

  const expensesByCategory = await db
    .select({
      category: transactionsTable.category,
      amount: sql<number>`coalesce(sum(amount::numeric), 0)::float`,
    })
    .from(transactionsTable)
    .where(and(eq(transactionsTable.userId, userId), eq(transactionsTable.type, "expense")))
    .groupBy(transactionsTable.category);

  // node-postgres can return numeric aggregates as strings even after ::float cast,
  // so always coerce to Number() before arithmetic to avoid string concatenation.
  const totalExpensesForPct =
    expensesByCategory.reduce((acc, e) => acc + Number(e.amount), 0) || 1;

  const totalIncome = Number(income[0]?.total ?? 0);
  const totalExpenses = Number(expenses[0]?.total ?? 0);

  res.json({
    totalIncome,
    totalExpenses,
    netProfit: totalIncome - totalExpenses,
    pendingInvoicesAmount: Number(pendingInvoices[0]?.total ?? 0),
    pendingInvoicesCount: Number(pendingInvoices[0]?.count ?? 0),
    monthlyIncome: monthlyIncome.map((m) => ({ ...m, amount: Number(m.amount) })),
    monthlyExpenses: monthlyExpenses.map((m) => ({ ...m, amount: Number(m.amount) })),
    expensesByCategory: expensesByCategory.map((e) => ({
      category: e.category,
      amount: Number(e.amount),
      percentage: Math.round((Number(e.amount) / totalExpensesForPct) * 100),
    })),
  });
}));

// Transactions
router.get("/transactions", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = ListTransactionsQueryParams.safeParse(req.query);

  const conditions: any[] = [eq(transactionsTable.userId, userId)];
  if (query.success && query.data.type) {
    conditions.push(eq(transactionsTable.type, query.data.type));
  }
  const limit = query.success ? (query.data.limit ?? 50) : 50;

  const transactions = await db
    .select()
    .from(transactionsTable)
    .where(and(...conditions))
    .orderBy(transactionsTable.createdAt)
    .limit(limit);

  const enriched = await Promise.all(
    transactions.map(async (t) => {
      let clientName: string | null = null;
      if (t.clientId) {
        const [c] = await db.select({ name: clientsTable.name }).from(clientsTable)
          .where(and(eq(clientsTable.id, t.clientId), eq(clientsTable.userId, userId)));
        clientName = c?.name ?? null;
      }
      return { ...t, amount: parseFloat(t.amount), clientName };
    })
  );

  res.json(enriched);
}));

router.post("/transactions", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const parsed = CreateTransactionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tx] = await db.insert(transactionsTable).values({ ...parsed.data, userId, amount: String(parsed.data.amount), date: toDateStr(parsed.data.date)! }).returning();
  res.status(201).json({ ...tx, amount: parseFloat(tx.amount), clientName: null });
}));

router.patch("/transactions/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = UpdateTransactionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateTransactionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tx] = await db
    .update(transactionsTable)
    .set({ ...parsed.data, amount: parsed.data.amount != null ? String(parsed.data.amount) : undefined, date: toDateStr(parsed.data.date) ?? undefined })
    .where(and(eq(transactionsTable.id, params.data.id), eq(transactionsTable.userId, userId)))
    .returning();

  if (!tx) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }
  res.json({ ...tx, amount: parseFloat(tx.amount), clientName: null });
}));

router.delete("/transactions/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = DeleteTransactionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(transactionsTable)
    .where(and(eq(transactionsTable.id, params.data.id), eq(transactionsTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }
  res.sendStatus(204);
}));

export default router;
