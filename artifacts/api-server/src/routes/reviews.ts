import { Router } from "express";
import { db, reviewsTable, usersTable, techniciansTable } from "@workspace/db";
import { eq, avg, count, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth-middleware";
import { CreateReviewBody } from "@workspace/api-zod";

const router = Router();

// GET /api/technicians/:id/reviews
router.get("/technicians/:id/reviews", async (req, res) => {
  const techId = parseInt(req.params.id);
  const reviews = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.technicianId, techId))
    .orderBy(desc(reviewsTable.createdAt));

  const rows = await Promise.all(
    reviews.map(async (r) => {
      const [cu] = await db.select().from(usersTable).where(eq(usersTable.id, r.customerId)).limit(1);
      return {
        id: r.id,
        technicianId: r.technicianId,
        customerId: r.customerId,
        customerName: cu?.name ?? "",
        customerAvatarUrl: cu?.avatarUrl ?? null,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
      };
    })
  );
  return res.json(rows);
});

// POST /api/reviews
router.post("/reviews", requireAuth, async (req: AuthRequest, res) => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "بيانات غير صالحة" });

  const { technicianId, requestId, rating, comment } = parsed.data;
  const [r] = await db
    .insert(reviewsTable)
    .values({ technicianId, customerId: req.userId!, requestId, rating, comment: comment ?? null })
    .returning();

  // Update technician rating & review count
  const [stats] = await db
    .select({
      avgRating: avg(reviewsTable.rating),
      cnt: count(reviewsTable.id),
    })
    .from(reviewsTable)
    .where(eq(reviewsTable.technicianId, technicianId));

  await db
    .update(techniciansTable)
    .set({
      rating: parseFloat((stats?.avgRating ?? "0").toString()),
      reviewCount: stats?.cnt ?? 0,
    })
    .where(eq(techniciansTable.id, technicianId));

  const [cu] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  return res.status(201).json({
    id: r.id,
    technicianId: r.technicianId,
    customerId: r.customerId,
    customerName: cu?.name ?? "",
    customerAvatarUrl: cu?.avatarUrl ?? null,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt,
  });
});

export default router;
