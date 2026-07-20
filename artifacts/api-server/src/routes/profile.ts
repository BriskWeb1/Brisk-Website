import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, profilesTable } from "@workspace/db";
import { UpdateProfileBody } from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/profile", requireAuth, async (req, res): Promise<void> => {
  const { userId } = req as AuthRequest;
  let [profile] = await db.select().from(profilesTable).where(eq(profilesTable.clerkId, userId));

  if (!profile) {
    // JIT provision profile
    const clerkUser = (req as any).auth?.sessionClaims;
    const name = clerkUser?.name || clerkUser?.firstName || "User";
    const email = clerkUser?.email || "";
    [profile] = await db.insert(profilesTable).values({ clerkId: userId, name, email }).returning();
  }

  res.json({
    id: profile.id,
    clerkId: profile.clerkId,
    name: profile.name,
    email: profile.email,
    avatarUrl: profile.avatarUrl,
    role: profile.role,
    plan: profile.plan,
    createdAt: profile.createdAt,
  });
});

router.patch("/profile", requireAuth, async (req, res): Promise<void> => {
  const { userId } = req as AuthRequest;
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let [profile] = await db.select().from(profilesTable).where(eq(profilesTable.clerkId, userId));
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.role !== undefined) updates.role = parsed.data.role;

  [profile] = await db.update(profilesTable).set(updates).where(eq(profilesTable.clerkId, userId)).returning();

  res.json({
    id: profile.id,
    clerkId: profile.clerkId,
    name: profile.name,
    email: profile.email,
    avatarUrl: profile.avatarUrl,
    role: profile.role,
    plan: profile.plan,
    createdAt: profile.createdAt,
  });
});

export default router;
