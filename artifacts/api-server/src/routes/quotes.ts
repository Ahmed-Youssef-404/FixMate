import { Router } from "express";
import { db, quotesTable, techniciansTable, usersTable, serviceRequestsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth-middleware";
import { CreateQuoteBody } from "@workspace/api-zod";

const router = Router({ mergeParams: true });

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

// GET /api/requests/:requestId/quotes
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const requestId = parseInt(req.params.requestId);
  const quotes = await db.select().from(quotesTable).where(eq(quotesTable.requestId, requestId));
  const rows = await Promise.all(quotes.map(buildQuoteRow));
  return res.json(rows);
});

// POST /api/requests/:requestId/quotes
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const requestId = parseInt(req.params.requestId);
  const parsed = CreateQuoteBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "بيانات غير صالحة" });

  const [tech] = await db
    .select()
    .from(techniciansTable)
    .where(eq(techniciansTable.userId, req.userId!))
    .limit(1);
  if (!tech) return res.status(403).json({ error: "غير مصرح. فنيون فقط" });

  const [q] = await db
    .insert(quotesTable)
    .values({
      requestId,
      technicianId: tech.id,
      inspectionPrice: parsed.data.inspectionPrice,
      estimatedRepairPrice: parsed.data.estimatedRepairPrice,
      estimatedArrivalHours: parsed.data.estimatedArrivalHours,
      estimatedDurationHours: parsed.data.estimatedDurationHours,
      notes: parsed.data.notes ?? null,
    })
    .returning();

  // Update request status to negotiating
  await db
    .update(serviceRequestsTable)
    .set({ status: "negotiating" })
    .where(and(eq(serviceRequestsTable.id, requestId), eq(serviceRequestsTable.status, "pending")));

  return res.status(201).json(await buildQuoteRow(q));
});

export default router;
