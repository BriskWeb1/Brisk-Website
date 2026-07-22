import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, profilesTable, projectsTable, tasksTable, clientsTable } from "@workspace/db";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

export const TRIAL_DAYS = 30;

// null means unlimited
export const PLAN_LIMITS = {
  trial:        { projects: 5,    tasks: 50,   clients: 3    },
  starter:      { projects: 5,    tasks: null,  clients: 10   },
  professional: { projects: null, tasks: null,  clients: null },
} as const;

export function computeTrialInfo(profile: {
  trialStartedAt: Date | null;
  createdAt: Date;
  stripeSubscriptionId: string | null;
  plan: string;
}) {
  const hasActiveSub = !!profile.stripeSubscriptionId;
  const trialStart = profile.trialStartedAt ?? profile.createdAt;
  const trialEndsAt = new Date(trialStart.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
  const now = new Date();
  const msLeft = trialEndsAt.getTime() - now.getTime();
  const trialDaysLeft = Math.max(0, Math.ceil(msLeft / (24 * 60 * 60 * 1000)));

  const isOnTrial = !hasActiveSub && trialDaysLeft > 0;
  const isTrialExpired = !hasActiveSub && trialDaysLeft <= 0;

  // Effective limit tier
  const tier: keyof typeof PLAN_LIMITS = hasActiveSub
    ? (profile.plan === "professional" ? "professional" : "starter")
    : (isOnTrial ? "trial" : "trial");

  return { isOnTrial, isTrialExpired, trialDaysLeft, trialEndsAt, tier };
}

/** GET /api/usage — current usage counts vs plan limits */
router.get("/usage", requireAuth, async (req, res): Promise<void> => {
  try {
    const { userId } = req as AuthRequest;

    const [profile] = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.clerkId, userId));

    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const { tier } = computeTrialInfo(profile);
    const limits = PLAN_LIMITS[tier];

    // Count owned records in parallel (userId columns store the Clerk ID string)
    const [projectRows, taskRows, clientRows] = await Promise.all([
      db.select().from(projectsTable).where(eq(projectsTable.userId, userId)),
      db.select().from(tasksTable).where(eq(tasksTable.userId, userId)),
      db.select().from(clientsTable).where(eq(clientsTable.userId, userId)),
    ]);

    res.json({
      projects: { used: projectRows.length, limit: limits.projects },
      tasks:    { used: taskRows.length,    limit: limits.tasks    },
      clients:  { used: clientRows.length,  limit: limits.clients  },
    });
  } catch (err: any) {
    console.error("Usage fetch error:", err);
    res.status(500).json({ error: "Failed to fetch usage" });
  }
});

export default router;
