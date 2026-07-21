import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, clientsTable } from "@workspace/db";
import {
  CreateClientBody,
  UpdateClientBody,
  GetClientParams,
  UpdateClientParams,
  DeleteClientParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { asyncHandler } from "../lib/asyncHandler";

const router: IRouter = Router();

router.get("/clients", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const clients = await db.select().from(clientsTable).where(eq(clientsTable.userId, userId)).orderBy(clientsTable.createdAt);
  res.json(clients.map((c) => ({ ...c, totalRevenue: parseFloat(c.totalRevenue) })));
}));

router.post("/clients", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const parsed = CreateClientBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [client] = await db.insert(clientsTable).values({ ...parsed.data, userId }).returning();
  res.status(201).json({ ...client, totalRevenue: parseFloat(client.totalRevenue) });
}));

router.get("/clients/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = GetClientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [client] = await db.select().from(clientsTable).where(
    and(eq(clientsTable.id, params.data.id), eq(clientsTable.userId, userId))
  );
  if (!client) {
    res.status(404).json({ error: "Client not found" });
    return;
  }
  res.json({ ...client, totalRevenue: parseFloat(client.totalRevenue) });
}));

router.patch("/clients/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = UpdateClientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateClientBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if (v !== undefined) updates[k] = v;
  }

  const [client] = await db
    .update(clientsTable)
    .set(updates)
    .where(and(eq(clientsTable.id, params.data.id), eq(clientsTable.userId, userId)))
    .returning();

  if (!client) {
    res.status(404).json({ error: "Client not found" });
    return;
  }
  res.json({ ...client, totalRevenue: parseFloat(client.totalRevenue) });
}));

router.delete("/clients/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = DeleteClientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(clientsTable)
    .where(and(eq(clientsTable.id, params.data.id), eq(clientsTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Client not found" });
    return;
  }
  res.sendStatus(204);
}));

export default router;
