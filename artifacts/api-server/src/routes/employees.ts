import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, employeesTable } from "@workspace/db";
import {
  CreateEmployeeBody,
  UpdateEmployeeBody,
  ListEmployeesQueryParams,
  GetEmployeeParams,
  UpdateEmployeeParams,
  DeleteEmployeeParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { toDateStr } from "../lib/dateUtils";
import { asyncHandler } from "../lib/asyncHandler";

const router: IRouter = Router();

router.get("/employees", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = ListEmployeesQueryParams.safeParse(req.query);

  const conditions: any[] = [eq(employeesTable.userId, userId)];
  if (query.success && query.data.department) {
    conditions.push(eq(employeesTable.department, query.data.department));
  }

  const employees = await db.select().from(employeesTable).where(and(...conditions)).orderBy(employeesTable.createdAt);
  res.json(employees);
}));

router.post("/employees", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const parsed = CreateEmployeeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [employee] = await db.insert(employeesTable).values({
    ...parsed.data,
    userId,
    startDate: toDateStr(parsed.data.startDate),
  }).returning();
  res.status(201).json(employee);
}));

router.get("/employees/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = GetEmployeeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [employee] = await db.select().from(employeesTable).where(
    and(eq(employeesTable.id, params.data.id), eq(employeesTable.userId, userId))
  );
  if (!employee) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }
  res.json(employee);
}));

router.patch("/employees/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = UpdateEmployeeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateEmployeeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if (v !== undefined) updates[k] = v;
  }
  if (updates.startDate !== undefined) updates.startDate = toDateStr(updates.startDate as any);

  const [employee] = await db
    .update(employeesTable)
    .set(updates)
    .where(and(eq(employeesTable.id, params.data.id), eq(employeesTable.userId, userId)))
    .returning();

  if (!employee) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }
  res.json(employee);
}));

router.delete("/employees/:id", requireAuth, asyncHandler(async (req, res) => {
  const { userId } = req as AuthRequest;
  const params = DeleteEmployeeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(employeesTable)
    .where(and(eq(employeesTable.id, params.data.id), eq(employeesTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }
  res.sendStatus(204);
}));

export default router;
