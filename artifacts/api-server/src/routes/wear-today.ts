import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, productsTable, wearLogsTable } from "@workspace/db";
import {
  GetWearTodayRecommendationBody,
  GetWearTodayRecommendationResponse,
  CreateWearLogBody,
  CreateWearLogResponse,
  UpdateWearLogParams,
  UpdateWearLogBody,
  UpdateWearLogResponse,
} from "@workspace/api-zod";
import { getWearTodayRecommendations } from "../lib/layering";

const router: IRouter = Router();

router.post("/wear-today/recommend", async (req, res): Promise<void> => {
  const parsed = GetWearTodayRecommendationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const allProducts = await db.select().from(productsTable);
  const result = getWearTodayRecommendations(allProducts, parsed.data);

  if (!result) {
    res.status(404).json({ error: "Add a perfume or cologne to your collection to get a recommendation." });
    return;
  }

  res.json(GetWearTodayRecommendationResponse.parse(result));
});

router.post("/wear-logs", async (req, res): Promise<void> => {
  const parsed = CreateWearLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [wearLog] = await db.insert(wearLogsTable).values(parsed.data).returning();

  res.status(201).json(CreateWearLogResponse.parse(wearLog));
});

router.patch("/wear-logs/:id", async (req, res): Promise<void> => {
  const params = UpdateWearLogParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateWearLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [wearLog] = await db
    .update(wearLogsTable)
    .set(parsed.data)
    .where(eq(wearLogsTable.id, params.data.id))
    .returning();

  if (!wearLog) {
    res.status(404).json({ error: "Wear log not found" });
    return;
  }

  res.json(UpdateWearLogResponse.parse(wearLog));
});

export default router;
