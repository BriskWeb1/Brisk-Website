import { Router, type IRouter } from "express";
import { eq, and, sql, gte } from "drizzle-orm";
import { db, projectsTable, tasksTable, meetingsTable, transactionsTable, clientsTable, employeesTable, activityLogTable } from "@workspace/db";
import { GetDashboardActivityQueryParams } from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { asyncHandler } from "../lib/asyncHandler";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;

  const [projectStats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      active: sql<number>`count(*) filter (where ${projectsTable.status} = 'active')::int`,
    })
    .from(projectsTable)
    .where(eq(projectsTable.userId, userId));

  const [taskStats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      completed: sql<number>`count(*) filter (where ${tasksTable.status} = 'done')::int`,
      overdue: sql<number>`count(*) filter (where ${tasksTable.dueDate} < current_date and ${tasksTable.status} != 'done')::int`,
    })
    .from(tasksTable)
    .where(eq(tasksTable.userId, userId));

  const now = new Date();
  const [meetingStats] = await db
    .select({ upcoming: sql<number>`count(*)::int` })
    .from(meetingsTable)
    .where(and(eq(meetingsTable.userId, userId), gte(meetingsTable.scheduledAt, now)));

  const [income] = await db
    .select({ total: sql<number>`coalesce(sum(amount::numeric), 0)::float` })
    .from(transactionsTable)
    .where(and(eq(transactionsTable.userId, userId), eq(transactionsTable.type, "income")));

  const [expenses] = await db
    .select({ total: sql<number>`coalesce(sum(amount::numeric), 0)::float` })
    .from(transactionsTable)
    .where(and(eq(transactionsTable.userId, userId), eq(transactionsTable.type, "expense")));

  const [clientStats] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(clientsTable)
    .where(eq(clientsTable.userId, userId));

  const [empStats] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(employeesTable)
    .where(eq(employeesTable.userId, userId));

  // Recent 3 projects
  const recentProjects = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.userId, userId))
    .orderBy(projectsTable.updatedAt)
    .limit(3);

  const enrichedProjects = recentProjects.map((p) => ({
    ...p,
    taskCount: 0,
    completedTaskCount: 0,
    progress: 0,
  }));

  // Today's tasks
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayTasks = await db
    .select()
    .from(tasksTable)
    .where(and(
      eq(tasksTable.userId, userId),
      sql`${tasksTable.dueDate} = ${todayStr}`,
      sql`${tasksTable.status} != 'done'`
    ))
    .limit(5);

  // Upcoming meetings
  const upcomingMeetings = await db
    .select()
    .from(meetingsTable)
    .where(and(eq(meetingsTable.userId, userId), gte(meetingsTable.scheduledAt, now)))
    .orderBy(meetingsTable.scheduledAt)
    .limit(3);

  res.json({
    totalProjects: Number(projectStats?.total ?? 0),
    activeProjects: Number(projectStats?.active ?? 0),
    totalTasks: Number(taskStats?.total ?? 0),
    completedTasks: Number(taskStats?.completed ?? 0),
    overdueTasksCount: Number(taskStats?.overdue ?? 0),
    upcomingMeetingsCount: Number(meetingStats?.upcoming ?? 0),
    totalIncome: Number(income?.total ?? 0),
    totalExpenses: Number(expenses?.total ?? 0),
    totalClients: Number(clientStats?.total ?? 0),
    totalEmployees: Number(empStats?.total ?? 0),
    recentProjects: enrichedProjects,
    todayTasks: todayTasks.map((t) => ({ ...t, projectName: null, assigneeName: null })),
    upcomingMeetings,
  });
}));

router.get("/dashboard/activity", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = GetDashboardActivityQueryParams.safeParse(req.query);
  const limit = query.success ? (query.data.limit ?? 20) : 20;

  const activities = await db
    .select()
    .from(activityLogTable)
    .where(eq(activityLogTable.userId, userId))
    .orderBy(activityLogTable.createdAt)
    .limit(limit);

  res.json(activities);
}));

export default router;
