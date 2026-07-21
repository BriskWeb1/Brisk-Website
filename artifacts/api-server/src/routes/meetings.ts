import { Router, type IRouter } from "express";
import { eq, and, gte, lt } from "drizzle-orm";
import { db, meetingsTable } from "@workspace/db";
import {
  CreateMeetingBody,
  UpdateMeetingBody,
  ListMeetingsQueryParams,
  GetMeetingParams,
  UpdateMeetingParams,
  DeleteMeetingParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { asyncHandler } from "../lib/asyncHandler";

const router: IRouter = Router();

router.get("/meetings", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = ListMeetingsQueryParams.safeParse(req.query);
  const now = new Date();

  const conditions: any[] = [eq(meetingsTable.userId, userId)];
  if (query.success && query.data.type === "upcoming") {
    conditions.push(gte(meetingsTable.scheduledAt, now));
  } else if (query.success && query.data.type === "past") {
    conditions.push(lt(meetingsTable.scheduledAt, now));
  }

  const meetings = await db.select().from(meetingsTable).where(and(...conditions)).orderBy(meetingsTable.scheduledAt);
  res.json(meetings);
}));

router.post("/meetings", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const parsed = CreateMeetingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [meeting] = await db.insert(meetingsTable).values({
    ...parsed.data,
    userId,
    scheduledAt: new Date(parsed.data.scheduledAt),
    participants: parsed.data.participants ?? [],
  }).returning();
  res.status(201).json(meeting);
}));

router.get("/meetings/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = GetMeetingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [meeting] = await db.select().from(meetingsTable).where(
    and(eq(meetingsTable.id, params.data.id), eq(meetingsTable.userId, userId))
  );
  if (!meeting) {
    res.status(404).json({ error: "Meeting not found" });
    return;
  }
  res.json(meeting);
}));

router.patch("/meetings/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = UpdateMeetingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateMeetingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if (v !== undefined) updates[k] = v;
  }
  if (updates.scheduledAt !== undefined) updates.scheduledAt = new Date(updates.scheduledAt as any);

  const [meeting] = await db
    .update(meetingsTable)
    .set(updates)
    .where(and(eq(meetingsTable.id, params.data.id), eq(meetingsTable.userId, userId)))
    .returning();

  if (!meeting) {
    res.status(404).json({ error: "Meeting not found" });
    return;
  }
  res.json(meeting);
}));

router.delete("/meetings/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = DeleteMeetingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(meetingsTable)
    .where(and(eq(meetingsTable.id, params.data.id), eq(meetingsTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Meeting not found" });
    return;
  }
  res.sendStatus(204);
}));

export default router;
