import { pgTable, serial, text, timestamp, integer, jsonb } from "drizzle-orm/pg-core";

// ── Invite links ────────────────────────────────────────────────────────────
export const projectInvitesTable = pgTable("project_invites", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  token: text("token").notNull().unique(),
  createdByClerkId: text("created_by_clerk_id").notNull(),
  defaultRole: text("default_role").notNull().default("viewer"),
  usedCount: integer("used_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ProjectInvite = typeof projectInvitesTable.$inferSelect;

// ── Project members ──────────────────────────────────────────────────────────
export const projectMembersTable = pgTable("project_members", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  clerkId: text("clerk_id").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull().default(""),
  avatarUrl: text("avatar_url"),
  role: text("role").notNull().default("viewer"), // admin | editor | viewer
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

export type ProjectMember = typeof projectMembersTable.$inferSelect;

// ── Chat messages ────────────────────────────────────────────────────────────
export interface MessageAttachment {
  name: string;
  type: string; // MIME type
  url: string;  // base64 data-URL or object-storage URL
  size: number; // bytes
}

export const projectMessagesTable = pgTable("project_messages", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  senderClerkId: text("sender_clerk_id").notNull(),
  senderName: text("sender_name").notNull(),
  senderRole: text("sender_role").notNull().default("member"),
  senderAvatarUrl: text("sender_avatar_url"),
  content: text("content").notNull(),
  attachments: jsonb("attachments").$type<MessageAttachment[]>().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ProjectMessage = typeof projectMessagesTable.$inferSelect;
