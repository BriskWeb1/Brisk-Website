import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, contactMessagesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { ReplitConnectors } from "@replit/connectors-sdk";
const router: IRouter = Router();

/** Build a base64url-encoded RFC 2822 email for the Gmail API */
function buildRawEmail(opts: {
  to: string;
  fromName: string;
  replyTo: string;
  subject: string;
  html: string;
}): string {
  const lines = [
    `To: ${opts.to}`,
    `Reply-To: ${opts.replyTo}`,
    `Subject: ${opts.subject}`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "",
    opts.html,
  ];
  const raw = lines.join("\r\n");
  // base64url (URL-safe, no padding)
  return Buffer.from(raw).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** POST /api/contact — public, no auth required */
router.post("/contact", async (req, res): Promise<void> => {
  const { name, email, subject, message } = req.body ?? {};
  if (!name || !email || !subject || !message) {
    res.status(400).json({ error: "Invalid submission" });
    return;
  }

  try {
    // 1. Save to DB
    const [saved] = await db
      .insert(contactMessagesTable)
      .values({ name, email, subject, message })
      .returning();

    // 2. Send Gmail notification (best-effort — don't fail the request if this errors)
    try {
      const connectors = new ReplitConnectors();

      // Get the owner's Gmail address so we know who to send to
      const profileResp = await connectors.proxy("google-mail", "/gmail/v1/users/me/profile");
      const profile = (await profileResp.json()) as { emailAddress?: string };
      const ownerEmail = profile.emailAddress ?? "";

      if (ownerEmail) {
        const html = `
<div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;background:#fff;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;">
  <div style="background:#111;padding:24px 28px;">
    <span style="color:#fff;font-size:18px;font-weight:800;letter-spacing:-0.4px;">Brisk</span>
    <span style="color:rgba(255,255,255,0.3);font-size:13px;margin-left:8px;">Contact Form</span>
  </div>
  <div style="padding:28px;">
    <h2 style="font-size:16px;font-weight:700;color:#111;margin:0 0 20px;">New message from your landing page</h2>
    <table style="width:100%;border-collapse:collapse;font-size:13px;color:#374151;">
      <tr><td style="padding:8px 0;border-bottom:1px solid #F3F4F6;font-weight:600;width:90px;">Name</td><td style="padding:8px 0;border-bottom:1px solid #F3F4F6;">${name}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #F3F4F6;font-weight:600;">Email</td><td style="padding:8px 0;border-bottom:1px solid #F3F4F6;"><a href="mailto:${email}" style="color:#111;">${email}</a></td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #F3F4F6;font-weight:600;">Subject</td><td style="padding:8px 0;border-bottom:1px solid #F3F4F6;">${subject}</td></tr>
    </table>
    <div style="margin-top:20px;">
      <p style="font-size:12px;font-weight:600;color:#9CA3AF;text-transform:uppercase;letter-spacing:.06em;margin:0 0 8px;">Message</p>
      <div style="background:#F9FAFB;border:1px solid #F3F4F6;border-radius:10px;padding:16px;font-size:14px;color:#374151;line-height:1.6;">${message.replace(/\n/g, "<br/>")}</div>
    </div>
    <div style="margin-top:24px;">
      <a href="mailto:${email}?subject=Re: ${encodeURIComponent(subject)}" style="display:inline-block;background:#111;color:#fff;font-size:13px;font-weight:700;padding:10px 20px;border-radius:10px;text-decoration:none;">Reply to ${name}</a>
    </div>
  </div>
  <div style="background:#F9FAFB;padding:14px 28px;font-size:11px;color:#9CA3AF;border-top:1px solid #F3F4F6;">
    Received ${new Date().toLocaleString()} · Brisk Contact Form
  </div>
</div>`;

        const raw = buildRawEmail({
          to: ownerEmail,
          fromName: "Brisk Contact Form",
          replyTo: email,
          subject: `[Contact] ${subject} — from ${name}`,
          html,
        });

        await connectors.proxy("google-mail", "/gmail/v1/users/me/messages/send", {
          method: "POST",
          body: JSON.stringify({ raw }),
          headers: { "Content-Type": "application/json" },
        });
      }
    } catch (mailErr) {
      console.error("Gmail notification failed (non-fatal):", mailErr);
    }

    res.status(201).json({ success: true, id: saved.id });
  } catch (err: any) {
    console.error("Contact form error:", err);
    res.status(500).json({ error: "Failed to save message" });
  }
});

/** GET /api/contact/messages — authenticated, dashboard use */
router.get("/contact/messages", requireAuth, async (_req, res): Promise<void> => {
  try {
    const messages = await db
      .select()
      .from(contactMessagesTable)
      .orderBy(desc(contactMessagesTable.createdAt));
    res.json(messages);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

/** PATCH /api/contact/messages/:id/read — mark as read */
router.patch("/contact/messages/:id/read", requireAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    const [msg] = await db
      .update(contactMessagesTable)
      .set({ isRead: true })
      .where(eq(contactMessagesTable.id, id))
      .returning();
    if (!msg) { res.status(404).json({ error: "Not found" }); return; }
    res.json(msg);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to update message" });
  }
});

export default router;
