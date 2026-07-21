import { Router, type IRouter } from "express";
import { eq, and, gte, lte } from "drizzle-orm";
import { db, eventsTable } from "@workspace/db";
import {
  CreateEventBody,
  UpdateEventBody,
  ListEventsQueryParams,
  GetEventParams,
  UpdateEventParams,
  DeleteEventParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { asyncHandler } from "../lib/asyncHandler";

const router: IRouter = Router();

router.get("/events", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = ListEventsQueryParams.safeParse(req.query);

  const conditions: any[] = [eq(eventsTable.userId, userId)];
  if (query.success) {
    if (query.data.start) conditions.push(gte(eventsTable.startDate, new Date(query.data.start)));
    if (query.data.end) conditions.push(lte(eventsTable.endDate, new Date(query.data.end)));
  }

  const events = await db.select().from(eventsTable).where(and(...conditions)).orderBy(eventsTable.startDate);
  res.json(events);
}));

router.post("/events", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [event] = await db.insert(eventsTable).values({
    ...parsed.data,
    userId,
    startDate: new Date(parsed.data.startDate),
    endDate: new Date(parsed.data.endDate),
  }).returning();
  res.status(201).json(event);
}));

router.get("/events/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = GetEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [event] = await db.select().from(eventsTable).where(
    and(eq(eventsTable.id, params.data.id), eq(eventsTable.userId, userId))
  );
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json(event);
}));

router.patch("/events/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = UpdateEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if (v !== undefined) updates[k] = v;
  }
  if (updates.startDate !== undefined) updates.startDate = new Date(updates.startDate as any);
  if (updates.endDate !== undefined) updates.endDate = new Date(updates.endDate as any);

  const [event] = await db
    .update(eventsTable)
    .set(updates)
    .where(and(eq(eventsTable.id, params.data.id), eq(eventsTable.userId, userId)))
    .returning();

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json(event);
}));

router.delete("/events/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = DeleteEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(eventsTable)
    .where(and(eq(eventsTable.id, params.data.id), eq(eventsTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.sendStatus(204);
}));

export default router;
