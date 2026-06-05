import { Router } from "express";
import { db, usersTable, techniciansTable, serviceRequestsTable, reviewsTable } from "@workspace/db";
import { eq, count, avg, sql } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth-middleware";
import { categoriesTable } from "@workspace/db";

const router = Router();

// GET /api/stats/platform
router.get("/platform", async (_req, res) => {
  const [techCount] = await db.select({ count: count() }).from(techniciansTable);
  const [customerCount] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "customer"));
  const [completedCount] = await db
    .select({ count: count() })
    .from(serviceRequestsTable)
    .where(eq(serviceRequestsTable.status, "completed"));
  const [catCount] = await db.select({ count: count() }).from(categoriesTable);
  const [avgRating] = await db.select({ avg: avg(techniciansTable.rating) }).from(techniciansTable);
  const cities = await db.selectDistinct({ city: techniciansTable.city }).from(techniciansTable);

  return res.json({
    totalTechnicians: techCount?.count ?? 0,
    totalCustomers: customerCount?.count ?? 0,
    totalCompletedJobs: completedCount?.count ?? 0,
    totalCategories: catCount?.count ?? 0,
    avgRating: parseFloat((avgRating?.avg ?? "0").toString()),
    citiesCovered: cities.length,
  });
});

// GET /api/stats/dashboard
router.get("/dashboard", requireAuth, async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const role = req.userRole;

  if (role === "technician") {
    const [tech] = await db
      .select()
      .from(techniciansTable)
      .where(eq(techniciansTable.userId, userId))
      .limit(1);

    if (!tech) return res.json({ totalRequests: 0, pendingRequests: 0, completedRequests: 0, activeRequests: 0 });

    const [totalR] = await db
      .select({ count: count() })
      .from(serviceRequestsTable)
      .where(eq(serviceRequestsTable.technicianId, userId));
    const [pendingR] = await db
      .select({ count: count() })
      .from(serviceRequestsTable)
      .where(sql`${serviceRequestsTable.technicianId} = ${userId} AND ${serviceRequestsTable.status} = 'pending'`);
    const [completedR] = await db
      .select({ count: count() })
      .from(serviceRequestsTable)
      .where(sql`${serviceRequestsTable.technicianId} = ${userId} AND ${serviceRequestsTable.status} = 'completed'`);
    const [activeR] = await db
      .select({ count: count() })
      .from(serviceRequestsTable)
      .where(sql`${serviceRequestsTable.technicianId} = ${userId} AND ${serviceRequestsTable.status} = 'accepted'`);

    return res.json({
      totalRequests: totalR?.count ?? 0,
      pendingRequests: pendingR?.count ?? 0,
      completedRequests: completedR?.count ?? 0,
      activeRequests: activeR?.count ?? 0,
      totalEarnings: null,
      avgRating: tech.rating,
      totalReviews: tech.reviewCount,
    });
  }

  // Customer
  const [total] = await db.select({ count: count() }).from(serviceRequestsTable).where(eq(serviceRequestsTable.customerId, userId));
  const [pending] = await db.select({ count: count() }).from(serviceRequestsTable).where(sql`${serviceRequestsTable.customerId} = ${userId} AND ${serviceRequestsTable.status} = 'pending'`);
  const [completed] = await db.select({ count: count() }).from(serviceRequestsTable).where(sql`${serviceRequestsTable.customerId} = ${userId} AND ${serviceRequestsTable.status} = 'completed'`);
  const [active] = await db.select({ count: count() }).from(serviceRequestsTable).where(sql`${serviceRequestsTable.customerId} = ${userId} AND ${serviceRequestsTable.status} = 'accepted'`);

  return res.json({
    totalRequests: total?.count ?? 0,
    pendingRequests: pending?.count ?? 0,
    completedRequests: completed?.count ?? 0,
    activeRequests: active?.count ?? 0,
    totalEarnings: null,
    avgRating: null,
    totalReviews: null,
  });
});

export default router;
