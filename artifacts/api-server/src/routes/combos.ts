import { Router, type IRouter } from "express";
import { eq, desc, inArray } from "drizzle-orm";
import { db, combosTable, productsTable } from "@workspace/db";
import {
  CreateComboBody,
  GetComboParams,
  GetComboResponse,
  UpdateComboParams,
  UpdateComboBody,
  UpdateComboResponse,
  DeleteComboParams,
  ListCombosResponse,
  CreateComboResponse,
  GetComboSuggestionsResponse,
  AnalyzeLayeringBody,
  AnalyzeLayeringResponse,
  GetLayeringRecommendationsBody,
  GetLayeringRecommendationsResponse,
} from "@workspace/api-zod";
import { generateComboSuggestions, analyzeLayering, rankRecommendations } from "../lib/layering";

const router: IRouter = Router();

router.get("/combos", async (_req, res): Promise<void> => {
  const combos = await db
    .select()
    .from(combosTable)
    .orderBy(desc(combosTable.createdAt));

  res.json(ListCombosResponse.parse(combos));
});

router.post("/combos", async (req, res): Promise<void> => {
  const parsed = CreateComboBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid combo body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [combo] = await db.insert(combosTable).values(parsed.data).returning();

  res.status(201).json(CreateComboResponse.parse(combo));
});

// Static routes must be declared before the "/:id" param route so
// "/combos/suggestions" isn't swallowed by the numeric id matcher.
router.get("/combos/suggestions", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable);
  const suggestions = generateComboSuggestions(products);
  res.json(GetComboSuggestionsResponse.parse(suggestions));
});

// Static routes must be declared before the "/:id" param route so
// "/combos/analyze" isn't swallowed by the numeric id matcher.
router.post("/combos/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzeLayeringBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { primaryProductId, bodySprayProductId, beardProductId } = parsed.data;
  const ids = [primaryProductId, bodySprayProductId, beardProductId].filter(
    (id): id is number => typeof id === "number",
  );

  const found = await db
    .select()
    .from(productsTable)
    .where(inArray(productsTable.id, ids));

  const primary = found.find((p) => p.id === primaryProductId);
  if (!primary) {
    res.status(404).json({ error: "Primary product not found" });
    return;
  }

  const secondaryIds = [bodySprayProductId, beardProductId].filter(
    (id): id is number => typeof id === "number",
  );
  const secondary = secondaryIds
    .map((id) => found.find((p) => p.id === id))
    .filter((p): p is (typeof found)[number] => Boolean(p));

  if (secondary.length !== secondaryIds.length) {
    res.status(404).json({ error: "One or more products not found" });
    return;
  }

  const analysis = analyzeLayering(primary, secondary);

  res.json(
    AnalyzeLayeringResponse.parse({
      productIds: [primary.id, ...secondary.map((p) => p.id)],
      ...analysis,
    }),
  );
});

router.post("/combos/recommendations", async (req, res): Promise<void> => {
  const parsed = GetLayeringRecommendationsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const allProducts = await db.select().from(productsTable);
  const results = rankRecommendations(allProducts, parsed.data.type, 5);

  res.json(
    GetLayeringRecommendationsResponse.parse({
      type: parsed.data.type,
      results,
    }),
  );
});

router.get("/combos/:id", async (req, res): Promise<void> => {
  const params = GetComboParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [combo] = await db
    .select()
    .from(combosTable)
    .where(eq(combosTable.id, params.data.id));

  if (!combo) {
    res.status(404).json({ error: "Combo not found" });
    return;
  }

  res.json(GetComboResponse.parse(combo));
});

router.patch("/combos/:id", async (req, res): Promise<void> => {
  const params = UpdateComboParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateComboBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [combo] = await db
    .update(combosTable)
    .set(parsed.data)
    .where(eq(combosTable.id, params.data.id))
    .returning();

  if (!combo) {
    res.status(404).json({ error: "Combo not found" });
    return;
  }

  res.json(UpdateComboResponse.parse(combo));
});

router.delete("/combos/:id", async (req, res): Promise<void> => {
  const params = DeleteComboParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [combo] = await db
    .delete(combosTable)
    .where(eq(combosTable.id, params.data.id))
    .returning();

  if (!combo) {
    res.status(404).json({ error: "Combo not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
