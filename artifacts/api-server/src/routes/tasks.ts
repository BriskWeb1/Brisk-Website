import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, tasksTable, projectsTable, employeesTable } from "@workspace/db";
import {
  CreateTaskBody,
  UpdateTaskBody,
  ListTasksQueryParams,
  GetTaskParams,
  UpdateTaskParams,
  DeleteTaskParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { toDateStr } from "../lib/dateUtils";
import { asyncHandler } from "../lib/asyncHandler";

const router: IRouter = Router();

async function enrichTask(task: any, userId: string) {
  let projectName: string | null = null;
  let assigneeName: string | null = null;

  if (task.projectId) {
    const [proj] = await db.select({ name: projectsTable.name }).from(projectsTable)
      .where(and(eq(projectsTable.id, task.projectId), eq(projectsTable.userId, userId)));
    projectName = proj?.name ?? null;
  }
  if (task.assigneeId) {
    const [emp] = await db.select({ name: employeesTable.name }).from(employeesTable)
      .where(and(eq(employeesTable.id, task.assigneeId), eq(employeesTable.userId, userId)));
    assigneeName = emp?.name ?? null;
  }

  return { ...task, projectName, assigneeName };
}

router.get("/tasks", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = ListTasksQueryParams.safeParse(req.query);

  const conditions: any[] = [eq(tasksTable.userId, userId)];
  if (query.success) {
    if (query.data.projectId) conditions.push(eq(tasksTable.projectId, query.data.projectId));
    if (query.data.status) conditions.push(eq(tasksTable.status, query.data.status));
    if (query.data.priority) conditions.push(eq(tasksTable.priority, query.data.priority));
    if (query.data.assigneeId) conditions.push(eq(tasksTable.assigneeId, query.data.assigneeId));
  }

  const tasks = await db.select().from(tasksTable).where(and(...conditions)).orderBy(tasksTable.createdAt);
  const enriched = await Promise.all(tasks.map((t) => enrichTask(t, userId)));
  res.json(enriched);
}));

router.post("/tasks", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [task] = await db.insert(tasksTable).values({
    ...parsed.data,
    userId,
    tags: parsed.data.tags ?? [],
    dueDate: toDateStr(parsed.data.dueDate),
  }).returning();
  const enriched = await enrichTask(task, userId);
  res.status(201).json(enriched);
}));

router.get("/tasks/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = GetTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db.select().from(tasksTable).where(
    and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, userId))
  );
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(await enrichTask(task, userId));
}));

router.patch("/tasks/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = UpdateTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Strip undefined values so Drizzle does not attempt to SET notNull columns to null
  const updates: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if (v !== undefined) updates[k] = v;
  }
  if (updates.dueDate !== undefined) {
    updates.dueDate = toDateStr(updates.dueDate as any);
  }
  updates.updatedAt = new Date();

  const [task] = await db
    .update(tasksTable)
    .set(updates)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, userId)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(await enrichTask(task, userId));
}));

router.delete("/tasks/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = DeleteTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(tasksTable)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.sendStatus(204);
}));

export default router;
