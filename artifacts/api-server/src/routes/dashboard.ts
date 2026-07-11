import { Router, type IRouter } from "express";
import { desc, sql } from "drizzle-orm";
import { db, productsTable, combosTable } from "@workspace/db";
import { GetDashboardSummaryResponse } from "@workspace/api-zod";
import { PRODUCT_CATEGORIES } from "@workspace/db";

const LOW_STOCK_THRESHOLD = 20;

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const allProducts = await db.select().from(productsTable);

  const categoryCounts = PRODUCT_CATEGORIES.map((category) => ({
    category,
    count: allProducts.filter((p) => p.category === category).length,
  }));

  const lowStockProducts = allProducts
    .filter((p) => p.amountRemainingPercent <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.amountRemainingPercent - b.amountRemainingPercent);

  const recentlyAdded = await db
    .select()
    .from(productsTable)
    .orderBy(desc(productsTable.createdAt))
    .limit(5);

  const [{ count: comboCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(combosTable);

  res.json(
    GetDashboardSummaryResponse.parse({
      totalProducts: allProducts.length,
      categoryCounts,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      recentlyAdded,
      savedComboCount: comboCount ?? 0,
    }),
  );
});

export default router;
