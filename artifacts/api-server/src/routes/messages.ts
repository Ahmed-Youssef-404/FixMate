import { Router } from "express";
import { db, messagesTable, usersTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth-middleware";
import { SendMessageBody } from "@workspace/api-zod";

const router = Router({ mergeParams: true });

// GET /api/requests/:requestId/messages
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const requestId = parseInt(req.params.requestId);
  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.requestId, requestId))
    .orderBy(asc(messagesTable.createdAt));

  const rows = await Promise.all(
    msgs.map(async (m) => {
      const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId)).limit(1);
      return {
        id: m.id,
        requestId: m.requestId,
        senderId: m.senderId,
        senderName: sender?.name ?? "",
        senderRole: m.senderRole,
        content: m.content,
        createdAt: m.createdAt,
      };
    })
  );
  return res.json(rows);
});

// POST /api/requests/:requestId/messages
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const requestId = parseInt(req.params.requestId);
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "بيانات غير صالحة" });

  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  const senderRole = (sender?.role === "technician" ? "technician" : "customer") as "customer" | "technician";

  const [m] = await db
    .insert(messagesTable)
    .values({
      requestId,
      senderId: req.userId!,
      senderRole,
      content: parsed.data.content,
    })
    .returning();

  return res.status(201).json({
    id: m.id,
    requestId: m.requestId,
    senderId: m.senderId,
    senderName: sender?.name ?? "",
    senderRole: m.senderRole,
    content: m.content,
    createdAt: m.createdAt,
  });
});

export default router;
