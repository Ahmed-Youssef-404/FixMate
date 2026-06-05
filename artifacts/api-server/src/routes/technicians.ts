import { Router } from "express";
import { db, techniciansTable, usersTable, categoriesTable, reviewsTable } from "@workspace/db";
import { eq, and, desc, asc, sql } from "drizzle-orm";

const router = Router();

async function buildTechnicianRow(t: typeof techniciansTable.$inferSelect) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, t.userId)).limit(1);
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, t.categoryId)).limit(1);
  return {
    id: t.id,
    userId: t.userId,
    name: user?.name ?? "",
    avatarUrl: user?.avatarUrl ?? null,
    categoryId: t.categoryId,
    categoryNameAr: cat?.nameAr ?? "",
    rating: t.rating,
    reviewCount: t.reviewCount,
    jobCount: t.jobCount,
    yearsOfExperience: t.yearsOfExperience,
    basePricePerHour: t.basePricePerHour,
    isAvailable: t.isAvailable,
    isVerified: t.isVerified,
    city: t.city,
    bio: t.bio,
    responseTimeMinutes: t.responseTimeMinutes,
  };
}

// GET /api/technicians
router.get("/", async (req, res) => {
  const { categoryId, city, sortBy, available } = req.query as {
    categoryId?: string;
    city?: string;
    sortBy?: string;
    available?: string;
  };

  let query = db.select().from(techniciansTable).$dynamic();

  const conditions = [];
  if (categoryId) conditions.push(eq(techniciansTable.categoryId, parseInt(categoryId)));
  if (city) conditions.push(eq(techniciansTable.city, city));
  if (available === "true") conditions.push(eq(techniciansTable.isAvailable, true));
  if (conditions.length > 0) query = query.where(and(...conditions));

  if (sortBy === "rating") query = query.orderBy(desc(techniciansTable.rating));
  else if (sortBy === "price") query = query.orderBy(asc(techniciansTable.basePricePerHour));
  else if (sortBy === "experience") query = query.orderBy(desc(techniciansTable.yearsOfExperience));
  else if (sortBy === "responseTime") query = query.orderBy(asc(techniciansTable.responseTimeMinutes));
  else query = query.orderBy(desc(techniciansTable.rating));

  const techs = await query;
  const rows = await Promise.all(techs.map(buildTechnicianRow));
  return res.json(rows);
});

// GET /api/technicians/top
router.get("/top", async (req, res) => {
  const limit = parseInt((req.query.limit as string) ?? "6");
  const techs = await db
    .select()
    .from(techniciansTable)
    .where(eq(techniciansTable.isVerified, true))
    .orderBy(desc(techniciansTable.rating))
    .limit(limit);
  const rows = await Promise.all(techs.map(buildTechnicianRow));
  return res.json(rows);
});

// GET /api/technicians/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [t] = await db.select().from(techniciansTable).where(eq(techniciansTable.id, id)).limit(1);
  if (!t) return res.status(404).json({ error: "الفني غير موجود" });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, t.userId)).limit(1);
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, t.categoryId)).limit(1);

  const recentReviewsRaw = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.technicianId, id))
    .orderBy(desc(reviewsTable.createdAt))
    .limit(5);

  const recentReviews = await Promise.all(
    recentReviewsRaw.map(async (r) => {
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

  return res.json({
    id: t.id,
    userId: t.userId,
    name: user?.name ?? "",
    avatarUrl: user?.avatarUrl ?? null,
    categoryId: t.categoryId,
    categoryNameAr: cat?.nameAr ?? "",
    rating: t.rating,
    reviewCount: t.reviewCount,
    jobCount: t.jobCount,
    yearsOfExperience: t.yearsOfExperience,
    basePricePerHour: t.basePricePerHour,
    isAvailable: t.isAvailable,
    isVerified: t.isVerified,
    city: t.city,
    bio: t.bio,
    specialties: t.specialties,
    coverageAreas: t.coverageAreas,
    portfolioImages: t.portfolioImages,
    certifications: t.certifications,
    responseTimeMinutes: t.responseTimeMinutes,
    recentReviews,
  });
});

export default router;
