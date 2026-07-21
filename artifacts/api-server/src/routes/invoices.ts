import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, invoicesTable, clientsTable } from "@workspace/db";
import {
  CreateInvoiceBody,
  UpdateInvoiceBody,
  ListInvoicesQueryParams,
  GetInvoiceParams,
  UpdateInvoiceParams,
  DeleteInvoiceParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { toDateStr } from "../lib/dateUtils";
import { asyncHandler } from "../lib/asyncHandler";

const router: IRouter = Router();

function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `INV-${year}-${rand}`;
}

async function enrichInvoice(inv: any, userId: string) {
  let clientName: string | null = null;
  if (inv.clientId) {
    const [c] = await db.select({ name: clientsTable.name }).from(clientsTable)
      .where(and(eq(clientsTable.id, inv.clientId), eq(clientsTable.userId, userId)));
    clientName = c?.name ?? null;
  }
  return { ...inv, amount: parseFloat(inv.amount), clientName };
}

router.get("/invoices", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = ListInvoicesQueryParams.safeParse(req.query);

  const conditions: any[] = [eq(invoicesTable.userId, userId)];
  if (query.success && query.data.status) {
    conditions.push(eq(invoicesTable.status, query.data.status));
  }

  const invoices = await db.select().from(invoicesTable).where(and(...conditions)).orderBy(invoicesTable.createdAt);
  const enriched = await Promise.all(invoices.map((i) => enrichInvoice(i, userId)));
  res.json(enriched);
}));

router.post("/invoices", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const parsed = CreateInvoiceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [inv] = await db.insert(invoicesTable).values({
    ...parsed.data,
    userId,
    amount: String(parsed.data.amount),
    invoiceNumber: generateInvoiceNumber(),
    dueDate: toDateStr(parsed.data.dueDate),
    issuedDate: toDateStr(parsed.data.issuedDate)!,
  }).returning();
  res.status(201).json(await enrichInvoice(inv, userId));
}));

router.get("/invoices/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = GetInvoiceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [inv] = await db.select().from(invoicesTable).where(
    and(eq(invoicesTable.id, params.data.id), eq(invoicesTable.userId, userId))
  );
  if (!inv) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }
  res.json(await enrichInvoice(inv, userId));
}));

router.patch("/invoices/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = UpdateInvoiceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateInvoiceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if (v !== undefined) updates[k] = v;
  }
  if (updates.amount !== undefined) updates.amount = String(updates.amount);
  if (updates.dueDate !== undefined) updates.dueDate = toDateStr(updates.dueDate as any);
  if (updates.issuedDate !== undefined) updates.issuedDate = toDateStr(updates.issuedDate as any);

  const [inv] = await db
    .update(invoicesTable)
    .set(updates)
    .where(and(eq(invoicesTable.id, params.data.id), eq(invoicesTable.userId, userId)))
    .returning();

  if (!inv) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }
  res.json(await enrichInvoice(inv, userId));
}));

router.delete("/invoices/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = DeleteInvoiceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(invoicesTable)
    .where(and(eq(invoicesTable.id, params.data.id), eq(invoicesTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }
  res.sendStatus(204);
}));

export default router;
