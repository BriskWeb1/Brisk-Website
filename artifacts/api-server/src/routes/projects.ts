import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, projectsTable, tasksTable } from "@workspace/db";
import {
  CreateProjectBody,
  UpdateProjectBody,
  ListProjectsQueryParams,
  GetProjectParams,
  UpdateProjectParams,
  DeleteProjectParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { toDateStr } from "../lib/dateUtils";
import { asyncHandler } from "../lib/asyncHandler";

const router: IRouter = Router();

router.get("/projects", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = ListProjectsQueryParams.safeParse(req.query);

  const conditions = [eq(projectsTable.userId, userId)];
  if (query.success && query.data.status) {
    conditions.push(eq(projectsTable.status, query.data.status));
  }

  const projects = await db.select().from(projectsTable).where(and(...conditions)).orderBy(projectsTable.createdAt);

  const taskCounts = await db
    .select({
      projectId: tasksTable.projectId,
      total: sql<number>`count(*)::int`,
      completed: sql<number>`count(*) filter (where ${tasksTable.status} = 'done')::int`,
    })
    .from(tasksTable)
    .where(eq(tasksTable.userId, userId))
    .groupBy(tasksTable.projectId);

  const countMap = new Map(taskCounts.map((t) => [t.projectId, t]));

  const result = projects.map((p) => {
    const counts = countMap.get(p.id);
    const taskCount = counts?.total ?? 0;
    const completedTaskCount = counts?.completed ?? 0;
    const progress = taskCount > 0 ? Math.round((completedTaskCount / taskCount) * 100) : 0;
    return { ...p, taskCount, completedTaskCount, progress };
  });

  res.json(result);
}));

router.post("/projects", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [project] = await db
    .insert(projectsTable)
    .values({ ...parsed.data, userId, dueDate: toDateStr(parsed.data.dueDate) })
    .returning();

  res.status(201).json({ ...project, taskCount: 0, completedTaskCount: 0, progress: 0 });
}));

router.get("/projects/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = GetProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [project] = await db.select().from(projectsTable).where(
    and(eq(projectsTable.id, params.data.id), eq(projectsTable.userId, userId))
  );
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  const [counts] = await db
    .select({
      total: sql<number>`count(*)::int`,
      completed: sql<number>`count(*) filter (where ${tasksTable.status} = 'done')::int`,
    })
    .from(tasksTable)
    .where(and(eq(tasksTable.projectId, project.id), eq(tasksTable.userId, userId)));

  const taskCount = counts?.total ?? 0;
  const completedTaskCount = counts?.completed ?? 0;
  const progress = taskCount > 0 ? Math.round((completedTaskCount / taskCount) * 100) : 0;

  res.json({ ...project, taskCount, completedTaskCount, progress });
}));

router.patch("/projects/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = UpdateProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if (v !== undefined) updates[k] = v;
  }
  if (updates.dueDate !== undefined) updates.dueDate = toDateStr(updates.dueDate as any);
  updates.updatedAt = new Date();

  const [project] = await db
    .update(projectsTable)
    .set(updates)
    .where(and(eq(projectsTable.id, params.data.id), eq(projectsTable.userId, userId)))
    .returning();

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.json({ ...project, taskCount: 0, completedTaskCount: 0, progress: 0 });
}));

router.delete("/projects/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = DeleteProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(projectsTable)
    .where(and(eq(projectsTable.id, params.data.id), eq(projectsTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.sendStatus(204);
}));

export default router;
