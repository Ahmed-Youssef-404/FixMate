import { Router } from "express";
import { db, serviceRequestsTable, usersTable, categoriesTable, quotesTable, techniciansTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth-middleware";
import { CreateRequestBody, UpdateRequestBody } from "@workspace/api-zod";

const router = Router();

async function buildRequestRow(r: typeof serviceRequestsTable.$inferSelect) {
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, r.categoryId)).limit(1);
  const [customer] = await db.select().from(usersTable).where(eq(usersTable.id, r.customerId)).limit(1);
  const [quoteCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(quotesTable)
    .where(eq(quotesTable.requestId, r.id));

  const acceptedQuoteRaw = await db
    .select()
    .from(quotesTable)
    .where(and(eq(quotesTable.requestId, r.id), eq(quotesTable.status, "accepted")))
    .limit(1);

  let acceptedQuote = undefined;
  if (acceptedQuoteRaw.length > 0) {
    const q = acceptedQuoteRaw[0];
    const [tech] = await db.select().from(techniciansTable).where(eq(techniciansTable.id, q.technicianId)).limit(1);
    const [techUser] = tech ? await db.select().from(usersTable).where(eq(usersTable.id, tech.userId)).limit(1) : [null];
    acceptedQuote = {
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
    quoteCount: quoteCount?.count ?? 0,
    acceptedQuote,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

// GET /api/requests
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const { status, role } = req.query as { status?: string; role?: string };
  let conditions: ReturnType<typeof eq>[] = [];

  if (role === "technician") {
    const [tech] = await db
      .select()
      .from(techniciansTable)
      .where(eq(techniciansTable.userId, req.userId!))
      .limit(1);
    if (tech) {
      const myQuotes = await db.select({ requestId: quotesTable.requestId }).from(quotesTable).where(eq(quotesTable.technicianId, tech.id));
      const requestIds = myQuotes.map((q) => q.requestId);
      if (requestIds.length === 0) return res.json([]);
      const all = await db.select().from(serviceRequestsTable).where(
        sql`${serviceRequestsTable.id} = ANY(${sql.raw(`ARRAY[${requestIds.join(",")}]`)})`,
      ).orderBy(desc(serviceRequestsTable.createdAt));
      const rows = await Promise.all(all.map(buildRequestRow));
      return res.json(rows);
    }
    return res.json([]);
  }

  // customer
  conditions.push(eq(serviceRequestsTable.customerId, req.userId!));
  if (status) conditions.push(eq(serviceRequestsTable.status, status as any));

  const all = await db
    .select()
    .from(serviceRequestsTable)
    .where(and(...conditions))
    .orderBy(desc(serviceRequestsTable.createdAt));
  const rows = await Promise.all(all.map(buildRequestRow));
  return res.json(rows);
});

// POST /api/requests
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const parsed = CreateRequestBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "بيانات غير صالحة" });

  const { categoryId, title, description, city, address, preferredDate } = parsed.data;
  const [r] = await db
    .insert(serviceRequestsTable)
    .values({
      customerId: req.userId!,
      categoryId,
      title,
      description,
      city,
      address: address ?? null,
      preferredDate: preferredDate ?? null,
    })
    .returning();

  return res.status(201).json(await buildRequestRow(r));
});

// GET /api/requests/:id
router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const [r] = await db.select().from(serviceRequestsTable).where(eq(serviceRequestsTable.id, id)).limit(1);
  if (!r) return res.status(404).json({ error: "الطلب غير موجود" });
  return res.json(await buildRequestRow(r));
});

// PATCH /api/requests/:id
router.patch("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const parsed = UpdateRequestBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "بيانات غير صالحة" });

  const [r] = await db
    .update(serviceRequestsTable)
    .set({ status: parsed.data.status as any })
    .where(eq(serviceRequestsTable.id, id))
    .returning();
  if (!r) return res.status(404).json({ error: "الطلب غير موجود" });
  return res.json(await buildRequestRow(r));
});

export default router;
