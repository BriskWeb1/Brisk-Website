/**
 * Project collaboration routes
 *  – invite link generation / joining
 *  – member management
 *  – project chat (polling-based)
 */
import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import {
  db,
  projectsTable,
  projectInvitesTable,
  projectMembersTable,
  projectMessagesTable,
  profilesTable,
  type MessageAttachment,
} from "@workspace/db";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { asyncHandler } from "../lib/asyncHandler";
import crypto from "crypto";

const router: IRouter = Router();

// ─── helpers ────────────────────────────────────────────────────────────────

/** Returns the project if the requester is owner or member. */
async function getAccessibleProject(projectId: number, clerkId: string) {
  const [project] = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.id, projectId));

  if (!project) return null;
  if (project.userId === clerkId) return { project, role: "admin" as string };

  const [member] = await db
    .select()
    .from(projectMembersTable)
    .where(
      and(
        eq(projectMembersTable.projectId, projectId),
        eq(projectMembersTable.clerkId, clerkId),
      ),
    );

  if (!member) return null;
  return { project, role: member.role };
}

/** Returns the caller's profile (name, avatarUrl). */
async function getProfile(clerkId: string) {
  const [profile] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.clerkId, clerkId));
  return profile ?? null;
}

// ─── INVITE ─────────────────────────────────────────────────────────────────

/** GET /api/invite/:token — public, returns project name + default role */
router.get(
  "/invite/:token",
  asyncHandler(async (req, res) => {
    const [invite] = await db
      .select()
      .from(projectInvitesTable)
      .where(eq(projectInvitesTable.token, req.params.token));

    if (!invite) {
      res.status(404).json({ error: "Invite link not found or has expired." });
      return;
    }

    const [project] = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.id, invite.projectId));

    if (!project) {
      res.status(404).json({ error: "Project no longer exists." });
      return;
    }

    res.json({
      projectId: project.id,
      projectName: project.name,
      defaultRole: invite.defaultRole,
    });
  }),
);

/** POST /api/invite/:token/join — authenticated, join via invite */
router.post(
  "/invite/:token/join",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;

    const [invite] = await db
      .select()
      .from(projectInvitesTable)
      .where(eq(projectInvitesTable.token, req.params.token));

    if (!invite) {
      res.status(404).json({ error: "Invite link not found or has expired." });
      return;
    }

    const [project] = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.id, invite.projectId));

    if (!project) {
      res.status(404).json({ error: "Project no longer exists." });
      return;
    }

    // Owner can't join their own project as a member
    if (project.userId === userId) {
      res.json({ projectId: project.id, alreadyMember: true });
      return;
    }

    // Check if already a member
    const [existing] = await db
      .select()
      .from(projectMembersTable)
      .where(
        and(
          eq(projectMembersTable.projectId, project.id),
          eq(projectMembersTable.clerkId, userId),
        ),
      );

    if (existing) {
      res.json({ projectId: project.id, alreadyMember: true });
      return;
    }

    // Get profile info for the new member
    const profile = await getProfile(userId);

    const [member] = await db
      .insert(projectMembersTable)
      .values({
        projectId: project.id,
        clerkId: userId,
        name: profile?.name ?? "Unknown",
        email: profile?.email ?? "",
        avatarUrl: profile?.avatarUrl,
        role: invite.defaultRole,
      })
      .returning();

    // Increment usedCount
    await db
      .update(projectInvitesTable)
      .set({ usedCount: invite.usedCount + 1 })
      .where(eq(projectInvitesTable.id, invite.id));

    res.status(201).json({ projectId: project.id, member });
  }),
);

/** POST /api/projects/:id/invite — generate invite link (owner or admin member) */
router.post(
  "/projects/:id/invite",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const projectId = Number(req.params.id);
    if (isNaN(projectId)) { res.status(400).json({ error: "Invalid project id" }); return; }

    const access = await getAccessibleProject(projectId, userId);
    if (!access) { res.status(403).json({ error: "Access denied" }); return; }
    if (access.role !== "admin") { res.status(403).json({ error: "Only admins can generate invite links" }); return; }

    const defaultRole = (req.body?.defaultRole as string) || "viewer";
    const token = crypto.randomBytes(20).toString("hex");

    // Delete old invite for this project by this user (keep things clean)
    await db
      .delete(projectInvitesTable)
      .where(
        and(
          eq(projectInvitesTable.projectId, projectId),
          eq(projectInvitesTable.createdByClerkId, userId),
        ),
      );

    const [invite] = await db
      .insert(projectInvitesTable)
      .values({ projectId, token, createdByClerkId: userId, defaultRole })
      .returning();

    res.status(201).json({ token: invite.token, defaultRole: invite.defaultRole });
  }),
);

// ─── MEMBERS ────────────────────────────────────────────────────────────────

/** GET /api/projects/:id/members */
router.get(
  "/projects/:id/members",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const projectId = Number(req.params.id);
    if (isNaN(projectId)) { res.status(400).json({ error: "Invalid project id" }); return; }

    const access = await getAccessibleProject(projectId, userId);
    if (!access) { res.status(403).json({ error: "Access denied" }); return; }

    const members = await db
      .select()
      .from(projectMembersTable)
      .where(eq(projectMembersTable.projectId, projectId))
      .orderBy(projectMembersTable.joinedAt);

    // Include owner as a synthetic "admin" entry
    const ownerProfile = await getProfile(access.project.userId);
    const owner = {
      id: 0,
      projectId,
      clerkId: access.project.userId,
      name: ownerProfile?.name ?? "Owner",
      email: ownerProfile?.email ?? "",
      avatarUrl: ownerProfile?.avatarUrl ?? null,
      role: "admin",
      joinedAt: access.project.createdAt,
      isOwner: true,
    };

    res.json([owner, ...members.map(m => ({ ...m, isOwner: false }))]);
  }),
);

/** PATCH /api/projects/:id/members/:memberId — update role */
router.patch(
  "/projects/:id/members/:memberId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const projectId = Number(req.params.id);
    const memberId = Number(req.params.memberId);
    if (isNaN(projectId) || isNaN(memberId)) { res.status(400).json({ error: "Invalid id" }); return; }

    const access = await getAccessibleProject(projectId, userId);
    if (!access) { res.status(403).json({ error: "Access denied" }); return; }
    if (access.role !== "admin") { res.status(403).json({ error: "Only admins can change roles" }); return; }

    const { role } = req.body as { role?: string };
    if (!role || !["admin", "editor", "viewer"].includes(role)) {
      res.status(400).json({ error: "Invalid role. Must be admin, editor, or viewer." });
      return;
    }

    const [updated] = await db
      .update(projectMembersTable)
      .set({ role })
      .where(
        and(
          eq(projectMembersTable.id, memberId),
          eq(projectMembersTable.projectId, projectId),
        ),
      )
      .returning();

    if (!updated) { res.status(404).json({ error: "Member not found" }); return; }

    res.json(updated);
  }),
);

/** DELETE /api/projects/:id/members/:memberId — remove member */
router.delete(
  "/projects/:id/members/:memberId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const projectId = Number(req.params.id);
    const memberId = Number(req.params.memberId);
    if (isNaN(projectId) || isNaN(memberId)) { res.status(400).json({ error: "Invalid id" }); return; }

    const access = await getAccessibleProject(projectId, userId);
    if (!access) { res.status(403).json({ error: "Access denied" }); return; }
    if (access.role !== "admin") { res.status(403).json({ error: "Only admins can remove members" }); return; }

    await db
      .delete(projectMembersTable)
      .where(
        and(
          eq(projectMembersTable.id, memberId),
          eq(projectMembersTable.projectId, projectId),
        ),
      );

    res.sendStatus(204);
  }),
);

// ─── CHAT ───────────────────────────────────────────────────────────────────

/** GET /api/projects/:id/messages?after=<id> */
router.get(
  "/projects/:id/messages",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const projectId = Number(req.params.id);
    if (isNaN(projectId)) { res.status(400).json({ error: "Invalid project id" }); return; }

    const access = await getAccessibleProject(projectId, userId);
    if (!access) { res.status(403).json({ error: "Access denied" }); return; }

    const messages = await db
      .select()
      .from(projectMessagesTable)
      .where(eq(projectMessagesTable.projectId, projectId))
      .orderBy(projectMessagesTable.createdAt)
      .limit(200);

    res.json(messages);
  }),
);

/** POST /api/projects/:id/messages */
router.post(
  "/projects/:id/messages",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthRequest;
    const projectId = Number(req.params.id);
    if (isNaN(projectId)) { res.status(400).json({ error: "Invalid project id" }); return; }

    const access = await getAccessibleProject(projectId, userId);
    if (!access) { res.status(403).json({ error: "Access denied" }); return; }

    const { content, attachments } = req.body as {
      content?: string;
      attachments?: MessageAttachment[];
    };

    if (!content?.trim() && (!attachments || attachments.length === 0)) {
      res.status(400).json({ error: "Message must have content or an attachment." });
      return;
    }

    const profile = await getProfile(userId);

    const [message] = await db
      .insert(projectMessagesTable)
      .values({
        projectId,
        senderClerkId: userId,
        senderName: profile?.name ?? "Unknown",
        senderRole: access.role,
        senderAvatarUrl: profile?.avatarUrl,
        content: content?.trim() ?? "",
        attachments: attachments ?? [],
      })
      .returning();

    res.status(201).json(message);
  }),
);

export default router;
