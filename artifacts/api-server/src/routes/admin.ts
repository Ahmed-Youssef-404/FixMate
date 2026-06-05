import { Router } from "express";
import { db, usersTable, techniciansTable, serviceRequestsTable, categoriesTable } from "@workspace/db";
import { eq, desc, sql, count } from "drizzle-orm";
import { requireAuth, requireAdmin, AuthRequest } from "../lib/auth-middleware";

const router = Router();
router.use(requireAuth);
router.use(requireAdmin);

// GET /api/admin/users
router.get("/users", async (req: AuthRequest, res) => {
  const { role, page = "1" } = req.query as { role?: string; page?: string };
  const pageNum = Math.max(1, parseInt(page));
  const pageSize = 20;
  const offset = (pageNum - 1) * pageSize;

  let query = db.select().from(usersTable).$dynamic();
  if (role) query = query.where(eq(usersTable.role, role as any));
  query = query.orderBy(desc(usersTable.createdAt)).limit(pageSize).offset(offset);

  const [countRes] = await db.select({ count: count() }).from(usersTable);
  const users = await query;

  return res.json({
    data: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      avatarUrl: u.avatarUrl,
      city: u.city,
      createdAt: u.createdAt,
    })),
    total: countRes?.count ?? 0,
    page: pageNum,
    pageSize,
  });
});

// POST /api/admin/technicians/:id/verify
router.post("/technicians/:id/verify", async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const [tech] = await db
    .update(techniciansTable)
    .set({ isVerified: true })
    .where(eq(techniciansTable.id, id))
    .returning();
  if (!tech) return res.status(404).json({ error: "الفني غير موجود" });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, tech.userId)).limit(1);
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, tech.categoryId)).limit(1);

  return res.json({
    id: tech.id,
    userId: tech.userId,
    name: user?.name ?? "",
    avatarUrl: user?.avatarUrl ?? null,
    categoryId: tech.categoryId,
    categoryNameAr: cat?.nameAr ?? "",
    rating: tech.rating,
    reviewCount: tech.reviewCount,
    jobCount: tech.jobCount,
    yearsOfExperience: tech.yearsOfExperience,
    basePricePerHour: tech.basePricePerHour,
    isAvailable: tech.isAvailable,
    isVerified: tech.isVerified,
    city: tech.city,
    bio: tech.bio,
    responseTimeMinutes: tech.responseTimeMinutes,
  });
});

// GET /api/admin/requests
router.get("/requests", async (req: AuthRequest, res) => {
  const { status, page = "1" } = req.query as { status?: string; page?: string };
  const pageNum = Math.max(1, parseInt(page));
  const pageSize = 20;
  const offset = (pageNum - 1) * pageSize;

  let query = db.select().from(serviceRequestsTable).$dynamic();
  if (status) query = query.where(eq(serviceRequestsTable.status, status as any));
  query = query.orderBy(desc(serviceRequestsTable.createdAt)).limit(pageSize).offset(offset);

  const [countRes] = await db.select({ count: count() }).from(serviceRequestsTable);
  const reqs = await query;

  const data = await Promise.all(
    reqs.map(async (r) => {
      const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, r.categoryId)).limit(1);
      const [customer] = await db.select().from(usersTable).where(eq(usersTable.id, r.customerId)).limit(1);
      return {
        id: r.id,
        customerId: r.customerId,
        customerName: customer?.name ?? "",
        technicianId: r.technicianId,
        categoryId: r.categoryId,
        categoryNameAr: cat?.nameAr ?? "",
        title: r.title,
        description: r.description,
        city: r.city,
        address: r.address,
        status: r.status,
        preferredDate: r.preferredDate,
        images: r.images,
        quoteCount: 0,
        acceptedQuote: undefined,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      };
    })
  );

  return res.json({ data, total: countRes?.count ?? 0, page: pageNum, pageSize });
});

export default router;
