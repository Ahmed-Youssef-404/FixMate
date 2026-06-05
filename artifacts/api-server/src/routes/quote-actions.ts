import { Router } from "express";
import { db, quotesTable, serviceRequestsTable, techniciansTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth-middleware";
import { usersTable } from "@workspace/db";

const router = Router();

async function buildQuoteRow(q: typeof quotesTable.$inferSelect) {
  const [tech] = await db.select().from(techniciansTable).where(eq(techniciansTable.id, q.technicianId)).limit(1);
  const [techUser] = tech
    ? await db.select().from(usersTable).where(eq(usersTable.id, tech.userId)).limit(1)
    : [null];
  return {
    id: q.id,
    requestId: q.requestId,
    technicianId: q.technicianId,
    technicianName: techUser?.name ?? "",
    technicianAvatarUrl: techUser?.avatarUrl ?? null,
    technicianRating: tech?.rating ?? 0,
    inspectionPrice: q.inspectionPrice,
    estimatedRepairPrice: q.estimatedRepairPrice,
    estimatedArrivalHours: q.estimatedArrivalHours,
    estimatedDurationHours: q.estimatedDurationHours,
    notes: q.notes,
    status: q.status,
    createdAt: q.createdAt,
  };
}

// POST /api/quotes/:id/accept
router.post("/:id/accept", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const [q] = await db.update(quotesTable).set({ status: "accepted" }).where(eq(quotesTable.id, id)).returning();
  if (!q) return res.status(404).json({ error: "العرض غير موجود" });

  // Update request status
  const [tech] = await db.select().from(techniciansTable).where(eq(techniciansTable.id, q.technicianId)).limit(1);
  await db.update(serviceRequestsTable).set({
    status: "accepted",
    technicianId: tech?.userId ?? null,
  }).where(eq(serviceRequestsTable.id, q.requestId));

  return res.json(await buildQuoteRow(q));
});

// POST /api/quotes/:id/reject
router.post("/:id/reject", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const [q] = await db.update(quotesTable).set({ status: "rejected" }).where(eq(quotesTable.id, id)).returning();
  if (!q) return res.status(404).json({ error: "العرض غير موجود" });
  return res.json(await buildQuoteRow(q));
});

export default router;
