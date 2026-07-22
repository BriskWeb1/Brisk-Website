import { Router, type IRouter } from "express";
import { ReplitConnectors } from "@replit/connectors-sdk";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

// Helper to parse "Display Name <email@domain.com>" into { name, email }
function parseFrom(raw: string): { name: string; email: string } {
  const match = raw.match(/^(.*?)\s*<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim().replace(/^"|"$/g, ""), email: match[2].trim() };
  }
  return { name: raw.trim(), email: raw.trim() };
}

/** GET /api/gmail/messages — fetch the 25 most recent inbox messages with metadata */
router.get("/gmail/messages", requireAuth, async (_req, res): Promise<void> => {
  try {
    const connectors = new ReplitConnectors();

    // 1. List message IDs in INBOX
    const listResp = await connectors.proxy(
      "google-mail",
      "/gmail/v1/users/me/messages?labelIds=INBOX&maxResults=25",
    );
    const listData = (await listResp.json()) as { messages?: { id: string }[] };

    if (!listData.messages || listData.messages.length === 0) {
      res.json([]);
      return;
    }

    // 2. Fetch message metadata in parallel (From, Subject, Date headers only)
    const messages = await Promise.all(
      listData.messages.map(async (msg) => {
        const msgResp = await connectors.proxy(
          "google-mail",
          `/gmail/v1/users/me/messages/${msg.id}?format=metadata` +
            `&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
        );
        const d = (await msgResp.json()) as {
          id: string;
          threadId: string;
          snippet: string;
          internalDate: string;
          labelIds: string[];
          payload?: { headers?: { name: string; value: string }[] };
        };

        const headers = d.payload?.headers ?? [];
        const h = (name: string) =>
          headers.find((x) => x.name.toLowerCase() === name.toLowerCase())?.value ?? "";

        const from = parseFrom(h("From"));

        return {
          id: d.id,
          threadId: d.threadId,
          from,
          subject: h("Subject") || "(no subject)",
          date: h("Date"),
          internalDate: d.internalDate,
          snippet: d.snippet ?? "",
          isUnread: (d.labelIds ?? []).includes("UNREAD"),
        };
      }),
    );

    // Sort newest first
    messages.sort((a, b) => Number(b.internalDate) - Number(a.internalDate));
    res.json(messages);
  } catch (err) {
    console.error("Gmail fetch error:", err);
    res.status(500).json({ error: "Failed to fetch Gmail messages" });
  }
});

/** POST /api/gmail/messages/:id/read — remove UNREAD label */
router.post("/gmail/messages/:id/read", requireAuth, async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const connectors = new ReplitConnectors();

    await connectors.proxy(
      "google-mail",
      `/gmail/v1/users/me/messages/${id}/modify`,
      {
        method: "POST",
        body: JSON.stringify({ removeLabelIds: ["UNREAD"] }),
        headers: { "Content-Type": "application/json" },
      },
    );

    res.json({ success: true });
  } catch (err) {
    console.error("Gmail mark-read error:", err);
    res.status(500).json({ error: "Failed to mark message as read" });
  }
});

export default router;
