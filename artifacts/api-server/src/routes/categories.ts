import { Router } from "express";
import { db, categoriesTable, techniciansTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /api/categories
router.get("/", async (_req, res) => {
  const cats = await db.select().from(categoriesTable).orderBy(categoriesTable.id);
  const techCounts = await db
    .select({ categoryId: techniciansTable.categoryId, count: sql<number>`count(*)::int` })
    .from(techniciansTable)
    .groupBy(techniciansTable.categoryId);

  const countMap = new Map(techCounts.map((r) => [r.categoryId, r.count]));
  return res.json(
    cats.map((c) => ({
      id: c.id,
      nameAr: c.nameAr,
      nameEn: c.nameEn,
      icon: c.icon,
      description: c.description,
      technicianCount: countMap.get(c.id) ?? 0,
    }))
  );
});

// GET /api/categories/:id
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id)).limit(1);
  if (!cat) return res.status(404).json({ error: "القسم غير موجود" });

  const [techCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(techniciansTable)
    .where(eq(techniciansTable.categoryId, id));

  return res.json({
    id: cat.id,
    nameAr: cat.nameAr,
    nameEn: cat.nameEn,
    icon: cat.icon,
    description: cat.description,
    technicianCount: techCount?.count ?? 0,
  });
});

export default router;
