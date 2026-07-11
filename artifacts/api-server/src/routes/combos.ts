import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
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
} from "@workspace/api-zod";
import { generateComboSuggestions } from "../lib/layering";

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
