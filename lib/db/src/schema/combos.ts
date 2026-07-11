import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const COMBO_OCCASIONS = [
  "daily",
  "evening",
  "special",
  "workout",
  "date",
] as const;

export const COMBO_SEASONS = [
  "spring",
  "summer",
  "fall",
  "winter",
  "any",
] as const;

export const combosTable = pgTable("combos", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  productIds: integer("product_ids").array().notNull().default([]),
  occasion: text("occasion"),
  season: text("season"),
  rating: integer("rating"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertComboSchema = createInsertSchema(combosTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCombo = z.infer<typeof insertComboSchema>;
export type Combo = typeof combosTable.$inferSelect;
